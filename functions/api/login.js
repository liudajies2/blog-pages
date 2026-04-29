// functions/api/login.js
const USERNAME = "admin";
const PASSWORD = "ww123456";

export async function onRequest(context) {
  const { request, env } = context;
  
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ success: false }), { status: 405 });
  }
  
  try {
    const body = await request.json();
    if (body.username === USERNAME && body.password === PASSWORD) {
      const token = btoa(JSON.stringify({ user: USERNAME, exp: Date.now() + 7 * 86400000 }));
      return new Response(JSON.stringify({ success: true, token }));
    }
  } catch {}
  
  return new Response(JSON.stringify({ success: false }), { status: 401 });
}