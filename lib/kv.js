import { kv } from "@vercel/kv";

export { kv };

export function checkAuth(req) {
  const token =
    req.headers.get("x-admin-token") ||
    req.headers.get("authorization")?.replace("Bearer ", "");
  return token === process.env.ADMIN_TOKEN;
}

export function unauthorized() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function parsePrice(str) {
  const n = parseFloat(String(str || "").replace(/[^\d.]/g, ""));
  return isNaN(n) ? 0 : n;
}
