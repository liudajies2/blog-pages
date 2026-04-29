// functions/api/blog/post.js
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
  
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ success: false }), { status: 405 });
  }
  
  const auth = request.headers.get("Authorization");
  const token = auth ? auth.replace("Bearer ", "") : "";
  if (!verifyToken(token, USERNAME)) {
    return new Response(JSON.stringify({ success: false }), { status: 401 });
  }
  
  const data = await request.json();
  if (!data.title) {
    return new Response(JSON.stringify({ success: false }), { status: 400 });
  }
  
  const id = Date.now().toString();
  await env.BLOG_KV.put(id, JSON.stringify({
    title: data.title,
    content: data.content || "",
    img: data.img || "",
    time: Date.now(),
    top: data.top || false
  }));
  
  return new Response(JSON.stringify({ success: true, id }));
}