const crypto = require("crypto");
const { getStore } = require("@netlify/blobs");

function checkInitData(initData, token) {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  params.delete("hash");
  const str = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = crypto.createHmac("sha256", "WebAppData").update(token).digest();
  const calc = crypto.createHmac("sha256", secret).update(str).digest("hex");
  return calc === hash ? JSON.parse(params.get("user")) : null;
}

exports.handler = async (event) => {
  const { initData, movieId } = JSON.parse(event.body || "{}");
  const token = process.env.BOT_TOKEN;
  const user = checkInitData(initData, token);
  if (!user) return { statusCode: 401, body: "invalid" };

  const movies = (await getStore("movies").get("list", { type: "json" })) || [];
  const movie = movies.find((m) => m.id === movieId);
  if (!movie) return { statusCode: 404, body: "movie not found" };

  const wallet = getStore("wallet");
  const coins = (await wallet.get(String(user.id), { type: "json" })) || 0;
  if (coins < movie.price) {
    return { statusCode: 200, body: JSON.stringify({ ok: false, coins }) };
  }

  await wallet.setJSON(String(user.id), coins - movie.price);
  await fetch(`https://api.telegram.org/bot${token}/sendVideo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: user.id, video: movie.file_id, caption: movie.name })
  });

  return { statusCode: 200, body: JSON.stringify({ ok: true, coins: coins - movie.price }) };
};
