// functions/api/logo/upload.js
const LOGO_KV_KEY = "site_logo_info";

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
  
  const formData = await request.formData();
  const file = formData.get("logo");
  if (!file) {
    return new Response(JSON.stringify({ success: false }), { status: 400 });
  }
  
  const buf = await file.arrayBuffer();
  const key = "logo_" + Date.now();
  await env.BLOG_KV.put(key, buf, { metadata: { type: file.type } });
  
  const host = request.headers.get("host");
  const proto = request.url.startsWith("https") ? "https" : "http";
  const logoUrl = `${proto}://${host}/api/i/${key}`;
  
  await env.BLOG_KV.put(LOGO_KV_KEY, JSON.stringify({ url: logoUrl, version: Date.now() }));
  
  return new Response(JSON.stringify({ success: true, url: logoUrl }));
}