// functions/api/logo/delete.js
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
  
  if (request.method !== "DELETE") {
    return new Response(JSON.stringify({ success: false }), { status: 405 });
  }
  
  const auth = request.headers.get("Authorization");
  const token = auth ? auth.replace("Bearer ", "") : "";
  if (!verifyToken(token, USERNAME)) {
    return new Response(JSON.stringify({ success: false }), { status: 401 });
  }
  
  await env.BLOG_KV.delete(LOGO_KV_KEY);
  return new Response(JSON.stringify({ success: true }));
}