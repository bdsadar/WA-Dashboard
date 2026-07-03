import { kv, checkAuth, unauthorized, getTodayKey, parsePrice } from "@/lib/kv";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-token, Authorization",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

// GET — ড্যাশবোর্ড data (last N days)
export async function GET(req) {
  if (!checkAuth(req)) return unauthorized();
  const url = new URL(req.url);
  const days = parseInt(url.searchParams.get("days") || "7");
  const result = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const day = (await kv.get(`stats:${key}`)) || {
      leads: 0,
      hotLeads: 0,
      orders: 0,
      revenue: 0,
    };
    result.push({ date: key, ...day });
  }

  return Response.json({ stats: result }, { headers: CORS });
}

// POST — extension থেকে স্ট্যাট পাঠানো হয়
export async function POST(req) {
  if (!checkAuth(req)) return unauthorized();
  const body = await req.json();
  const dateKey = body.date || getTodayKey();
  const kvKey = `stats:${dateKey}`;

  const existing = (await kv.get(kvKey)) || {
    leads: 0,
    hotLeads: 0,
    orders: 0,
    revenue: 0,
  };

  if (body.event === "lead") {
    existing.leads = Math.max(existing.leads, body.totalLeads || existing.leads + 1);
  } else if (body.event === "hotLead") {
    existing.hotLeads = Math.max(
      existing.hotLeads,
      body.totalHotLeads || existing.hotLeads + 1
    );
  } else if (body.event === "order") {
    existing.orders += 1;
    existing.revenue += parsePrice(body.price);
  } else if (body.event === "sync") {
    // Extension পুরো দিনের স্ট্যাট একবারে সিঙ্ক করে
    existing.leads = body.leads ?? existing.leads;
    existing.hotLeads = body.hotLeads ?? existing.hotLeads;
    existing.orders = body.orders ?? existing.orders;
    existing.revenue = body.revenue ?? existing.revenue;
  }

  await kv.set(kvKey, existing, { ex: 60 * 60 * 24 * 35 }); // ৩৫ দিন রাখো
  return Response.json({ ok: true }, { headers: CORS });
}
