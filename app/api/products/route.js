import { kv, checkAuth, unauthorized } from "@/lib/kv";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-token, Authorization",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

// GET — Extension এবং ড্যাশবোর্ড দুটোই ব্যবহার করে
export async function GET(req) {
  if (!checkAuth(req)) return unauthorized();
  const products = (await kv.get("products")) || [];
  return Response.json({ products }, { headers: CORS });
}

// POST — নতুন প্রোডাক্ট যোগ বা সম্পূর্ণ লিস্ট রিপ্লেস
export async function POST(req) {
  if (!checkAuth(req)) return unauthorized();
  const body = await req.json();

  if (body.action === "replace_all") {
    await kv.set("products", body.products || []);
    return Response.json({ ok: true }, { headers: CORS });
  }

  // একটা নতুন প্রোডাক্ট যোগ
  const products = (await kv.get("products")) || [];
  const newProduct = {
    id: Date.now().toString(),
    name: body.name || "",
    price: body.price || "",
    benefits: body.benefits || "",
    stock: body.stock || "আছে",
    createdAt: new Date().toISOString(),
  };
  products.push(newProduct);
  await kv.set("products", products);
  return Response.json({ ok: true, product: newProduct }, { headers: CORS });
}

// PUT — প্রোডাক্ট আপডেট
export async function PUT(req) {
  if (!checkAuth(req)) return unauthorized();
  const body = await req.json();
  const products = (await kv.get("products")) || [];
  const idx = products.findIndex((p) => p.id === body.id);
  if (idx === -1)
    return Response.json({ error: "Not found" }, { status: 404, headers: CORS });
  products[idx] = { ...products[idx], ...body, id: body.id };
  await kv.set("products", products);
  return Response.json({ ok: true }, { headers: CORS });
}

// DELETE — প্রোডাক্ট মুছুন
export async function DELETE(req) {
  if (!checkAuth(req)) return unauthorized();
  const { id } = await req.json();
  let products = (await kv.get("products")) || [];
  products = products.filter((p) => p.id !== id);
  await kv.set("products", products);
  return Response.json({ ok: true }, { headers: CORS });
}
