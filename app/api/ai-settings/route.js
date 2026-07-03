import { kv, checkAuth, unauthorized } from "@/lib/kv";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-token, Authorization",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

const DEFAULTS = {
  shopName: "আমাদের শপ",
  shopPolicy: "",
  customInstructions: "",
  greetingMessage: "",
  closingMessage: "",
};

export async function GET(req) {
  if (!checkAuth(req)) return unauthorized();
  const settings = (await kv.get("ai-settings")) || DEFAULTS;
  return Response.json({ settings }, { headers: CORS });
}

export async function POST(req) {
  if (!checkAuth(req)) return unauthorized();
  const body = await req.json();
  const current = (await kv.get("ai-settings")) || DEFAULTS;
  const updated = { ...current, ...body };
  await kv.set("ai-settings", updated);
  return Response.json({ ok: true, settings: updated }, { headers: CORS });
}
