// functions/api/buttons.js
const BUTTONS_KV_KEY = "quick_buttons";

const DEFAULT_BUTTONS = [
  { name: "百度", url: "https://www.baidu.com", enabled: true },
  { name: "谷歌", url: "https://www.google.com", enabled: true },
  { name: "GitHub", url: "https://github.com", enabled: true },
  { name: "淘宝", url: "https://www.taobao.com", enabled: true },
  { name: "京东", url: "https://www.jd.com", enabled: true },
  { name: "哔哩哔哩", url: "https://www.bilibili.com", enabled: true },
  { name: "知乎", url: "https://www.zhihu.com", enabled: true },
  { name: "微博", url: "https://weibo.com", enabled: true },
  { name: "抖音", url: "https://www.douyin.com", enabled: true },
  { name: "网易云音乐", url: "https://music.163.com", enabled: true }
];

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
  
  // GET - 获取快捷链接
  if (request.method === "GET") {
    try {
      const data = await env.BLOG_KV.get(BUTTONS_KV_KEY);
      if (data) {
        return new Response(data, { headers: { "Content-Type": "application/json" } });
      }
    } catch {}
    return new Response(JSON.stringify(DEFAULT_BUTTONS), { headers: { "Content-Type": "application/json" } });
  }
  
  // POST - 保存快捷链接
  if (request.method === "POST") {
    const auth = request.headers.get("Authorization");
    const token = auth ? auth.replace("Bearer ", "") : "";
    if (!verifyToken(token, USERNAME)) {
      return new Response(JSON.stringify({ success: false }), { status: 401 });
    }
    
    const buttons = await request.json();
    await env.BLOG_KV.put(BUTTONS_KV_KEY, JSON.stringify(buttons));
    return new Response(JSON.stringify({ success: true }));
  }
  
  return new Response(JSON.stringify({ success: false }), { status: 405 });
}