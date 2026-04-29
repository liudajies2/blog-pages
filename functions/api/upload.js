// functions/api/upload.js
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
  
  const form = await request.formData();
  const file = form.get("file");
  if (!file) {
    return new Response(JSON.stringify({ success: false }), { status: 400 });
  }
  
  const buf = await file.arrayBuffer();
  const key = "img_" + Date.now() + "_" + (file.name || "image");
  await env.BLOG_KV.put(key, buf, { metadata: { type: file.type, name: file.name } });
  
  const host = request.headers.get("host");
  const proto = request.url.startsWith("https") ? "https" : "http";
  const url = `${proto}://${host}/api/i/${key}`;
  
  return new Response(JSON.stringify({ success: true, url, key }));
}