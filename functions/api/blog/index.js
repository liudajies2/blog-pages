// functions/api/blog/index.js
export async function onRequest(context) {
  const { env } = context;
  const list = [];
  
  try {
    const { keys } = await env.BLOG_KV.list();
    for (const key of keys) {
      if (/^\d+$/.test(key.name) && !key.name.startsWith("img_") && !key.name.startsWith("logo_")) {
        const val = await env.BLOG_KV.get(key.name);
        if (val) {
          const p = JSON.parse(val);
          list.push({ id: key.name, title: p.title, time: p.time, img: p.img || "" });
        }
      }
    }
  } catch {}
  
  list.sort((a, b) => b.time - a.time);
  return new Response(JSON.stringify({ list }), {
    headers: { "Content-Type": "application/json" }
  });
}