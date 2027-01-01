const { getStore } = require("@netlify/blobs");

exports.handler = async (event) => {
  const update = JSON.parse(event.body || "{}");
  const post = update.channel_post;
  if (!post || !post.video) return { statusCode: 200, body: "ok" };

  const store = getStore("movies");
  const list = (await store.get("list", { type: "json" })) || [];

  list.unshift({
    id: post.message_id,
    name: post.caption || "নামহীন ভিডিও",
    price: 3,
    file_id: post.video.file_id
  });

  await store.setJSON("list", list);
  return { statusCode: 200, body: "ok" };
};
