// functions/api/i/[key].js
export async function onRequest(context) {
  const { env, params } = context;
  const key = params.key;
  
  const img = await env.BLOG_KV.get(key, { type: "arrayBuffer" });
  if (!img) {
    return new Response("404", { status: 404 });
  }
  
  const meta = await env.BLOG_KV.get(key, { metadata: true });
  return new Response(img, {
    headers: {
      "Content-Type": meta?.type || "image/jpeg",
      "Cache-Control": "max-age=31536000"
    }
  });
}