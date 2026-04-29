// functions/api/featured.js
export async function onRequest(context) {
  const { env } = context;
  const tops = [];
  const all = [];
  
  try {
    const { keys } = await env.BLOG_KV.list();
    for (const key of keys) {
      if (/^\d+$/.test(key.name) && !key.name.startsWith("img_") && !key.name.startsWith("logo_")) {
        const val = await env.BLOG_KV.get(key.name);
        if (val) {
          const p = JSON.parse(val);
          const item = { id: key.name, title: p.title, content: p.content || "", img: p.img || "", time: p.time };
          all.push(item);
          if (p.top) tops.push(item);
        }
      }
    }
  } catch {}
  
  tops.sort((a, b) => b.time - a.time);
  all.sort((a, b) => b.time - a.time);
  const res = tops.length ? tops[0] : (all.length ? all[0] : { isEmpty: true });
  
  return new Response(JSON.stringify(res), {
    headers: { "Content-Type": "application/json" }
  });
}