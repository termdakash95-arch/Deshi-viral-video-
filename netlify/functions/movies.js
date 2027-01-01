const { getStore } = require("@netlify/blobs");

exports.handler = async () => {
  const store = getStore("movies");
  const list = (await store.get("list", { type: "json" })) || [];
  const safe = list.map(({ id, name, price }) => ({ id, name, price }));
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(safe)
  };
};
