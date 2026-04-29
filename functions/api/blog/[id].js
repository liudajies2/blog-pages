// functions/api/blog/[id].js
function verifyToken(token, USERNAME) {
  if (!token) return false;
  try {
    const data = JSON.parse(atob(token));
    return data.user === USERNAME && data.exp > Date.now();
  } catch { return false; }
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const USERNAME = "admin";
  const id = params.id;
  
  // GET - 获取单篇文章
  if (request.method === "GET") {
    const val = await env.BLOG_KV.get(id);
    if (!val) {
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    }
    const p = JSON.parse(val);
    return new Response(JSON.stringify({ id, title: p.title, content: p.content || "", img: p.img || "", time: p.time }), {
      headers: { "Content-Type": "application/json" }
    });
  }
  
  // PUT - 更新文章
  if (request.method === "PUT") {
    const auth = request.headers.get("Authorization");
    const token = auth ? auth.replace("Bearer ", "") : "";
    if (!verifyToken(token, USERNAME)) {
      return new Response(JSON.stringify({ success: false }), { status: 401 });
    }
    
    const old = await env.BLOG_KV.get(id);
    if (!old) {
      return new Response(JSON.stringify({ success: false }), { status: 404 });
    }
    
    const data = await request.json();
    const p = JSON.parse(old);
    await env.BLOG_KV.put(id, JSON.stringify({
      title: data.title,
      content: data.content || "",
      img: data.img || p.img,
      time: p.time,
      top: data.top !== undefined ? data.top : p.top
    }));
    return new Response(JSON.stringify({ success: true }));
  }
  
  // DELETE - 删除文章
  if (request.method === "DELETE") {
    const auth = request.headers.get("Authorization");
    const token = auth ? auth.replace("Bearer ", "") : "";
    if (!verifyToken(token, USERNAME)) {
      return new Response(JSON.stringify({ success: false }), { status: 401 });
    }
    
    await env.BLOG_KV.delete(id);
    return new Response(JSON.stringify({ success: true }));
  }
  
  return new Response(JSON.stringify({ success: false }), { status: 405 });
}