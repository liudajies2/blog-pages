// functions/api/logo/index.js
const LOGO_KV_KEY = "site_logo_info";

export async function onRequest(context) {
  const { env } = context;
  
  try {
    const logoData = await env.BLOG_KV.get(LOGO_KV_KEY);
    if (logoData) {
      const logo = JSON.parse(logoData);
      return new Response(JSON.stringify({ success: true, url: logo.url, version: logo.version || 0 }), {
        headers: { "Content-Type": "application/json" }
      });
    }
  } catch (e) {}
  
  return new Response(JSON.stringify({ success: false, url: "" }), {
    headers: { "Content-Type": "application/json" }
  });
}