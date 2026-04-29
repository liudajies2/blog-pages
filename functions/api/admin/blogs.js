// functions/api/admin/blogs.js
function verifyToken(token, USERNAME) {
  if (!token) return false;
  try {
    const data = JSON.parse(atob(token));
    return data.user === USERNAME && data.exp > Date.now();
  } catch { return false; }
}

export async function onRequest(context) {
  const { request, env } = context;
  const USERNAME = "admin";
  
  const auth = request.headers.get("Authorization");
  const token = auth ? auth.replace("Bearer ", "") : "";
  if (!verifyToken(token, USERNAME)) {
    return new Response(JSON.stringify({ success: false }), { status: 401 });
  }
  
  const list = [];
  try {
    const { keys } = await env.BLOG_KV.list();
    for (const key of keys) {
      if (/^\d+$/.test(key.name) && !key.name.startsWith("img_") && !key.name.startsWith("logo_")) {
        const val = await env.BLOG_KV.get(key.name);
        if (val) {
          const p = JSON.parse(val);
          list.push({ id: key.name, title: p.title, time: p.time, img: p.img || "", top: p.top || false });
        }
      }
    }
  } catch {}
  
  list.sort((a, b) => b.time - a.time);
  return new Response(JSON.stringify({ list }), {
    headers: { "Content-Type": "application/json" }
  });
}