"use client";
import { useEffect, useState } from "react";

const EMPTY = { name: "", price: "", benefits: "", stock: "আছে" };

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null); // editing product id
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const token = () => localStorage.getItem("wa_admin_token");

  async function load() {
    const res = await fetch("/api/products", { headers: { "x-admin-token": token() } });
    if (res.ok) setProducts((await res.json()).products);
  }

  useEffect(() => { load(); }, []);

  function flash(text) {
    setMsg(text);
    setTimeout(() => setMsg(""), 2500);
  }

  async function submit() {
    if (!form.name || !form.price) return flash("❌ নাম এবং দাম আবশ্যক");
    setLoading(true);
    if (editing) {
      await fetch("/api/products", {
        method: "PUT",
        headers: { "x-admin-token": token(), "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editing }),
      });
      flash("✅ প্রোডাক্ট আপডেট হয়েছে");
      setEditing(null);
    } else {
      await fetch("/api/products", {
        method: "POST",
        headers: { "x-admin-token": token(), "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      flash("✅ প্রোডাক্ট যোগ হয়েছে");
    }
    setForm(EMPTY);
    await load();
    setLoading(false);
  }

  async function del(id) {
    if (!confirm("এই প্রোডাক্টটা মুছে দেবেন?")) return;
    await fetch("/api/products", {
      method: "DELETE",
      headers: { "x-admin-token": token(), "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await load();
    flash("🗑️ মুছে দেওয়া হয়েছে");
  }

  function startEdit(p) {
    setEditing(p.id);
    setForm({ name: p.name, price: p.price, benefits: p.benefits || "", stock: p.stock || "আছে" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <h1 style={{ margin: "0 0 24px", fontSize: 22 }}>📦 প্রোডাক্ট ম্যানেজমেন্ট</h1>

      {/* Form */}
      <div style={{ background: "#111b21", border: "1px solid #2a3942", borderRadius: 12, padding: 20, marginBottom: 28 }}>
        <div style={{ fontWeight: 600, marginBottom: 14, color: "#aebac1" }}>
          {editing ? "✏️ প্রোডাক্ট সম্পাদনা" : "➕ নতুন প্রোডাক্ট যোগ করুন"}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={S.label}>প্রোডাক্টের নাম *</label>
            <input style={S.input} placeholder="যেমন: Mini DC UPS ET3" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>দাম *</label>
            <input style={S.input} placeholder="যেমন: ১৪৫০ টাকা" value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>স্টক অবস্থা</label>
            <select style={S.input} value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}>
              <option>আছে</option>
              <option>সীমিত</option>
              <option>নেই</option>
            </select>
          </div>
        </div>
        <div style={{ marginTop: 12 }}>
          <label style={S.label}>বেনিফিট / বিস্তারিত (AI এটা কথার মধ্যে ব্যবহার করবে)</label>
          <textarea style={{ ...S.input, minHeight: 80, resize: "vertical" }}
            placeholder="যেমন: লোডশেডিং এ ৩-৪ ঘন্টা ব্যাকআপ, ছোট সাইজ, যেকোনো ডিভাইসে কাজ করে"
            value={form.benefits}
            onChange={(e) => setForm({ ...form, benefits: e.target.value })} />
        </div>
        {msg && <div style={{ marginTop: 10, color: msg.startsWith("❌") ? "#ff7a59" : "#25d366", fontSize: 13 }}>{msg}</div>}
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <button style={S.btnPrimary} onClick={submit} disabled={loading}>
            {loading ? "..." : editing ? "আপডেট করুন" : "যোগ করুন"}
          </button>
          {editing && (
            <button style={S.btnSecondary} onClick={() => { setEditing(null); setForm(EMPTY); }}>
              বাতিল
            </button>
          )}
        </div>
      </div>

      {/* Product list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {products.length === 0 && (
          <div style={{ color: "#667781", textAlign: "center", padding: 40 }}>কোনো প্রোডাক্ট নেই — উপরে যোগ করুন</div>
        )}
        {products.map((p) => (
          <div key={p.id} style={{ background: "#111b21", border: "1px solid #2a3942", borderRadius: 10, padding: "14px 18px", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{p.name}</div>
              <div style={{ color: "#ffd166", fontSize: 14, marginBottom: 4 }}>{p.price}</div>
              <div style={{ color: "#8696a0", fontSize: 13 }}>{p.benefits}</div>
            </div>
            <div style={{ flexShrink: 0 }}>
              <span style={{
                background: p.stock === "নেই" ? "#3d1515" : p.stock === "সীমিত" ? "#3d2e00" : "#1f3a2a",
                color: p.stock === "নেই" ? "#ff7a59" : p.stock === "সীমিত" ? "#ffd166" : "#25d366",
                padding: "3px 10px", borderRadius: 20, fontSize: 12,
              }}>{p.stock}</span>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <button style={S.btnSmall} onClick={() => startEdit(p)}>✏️ সম্পাদনা</button>
              <button style={{ ...S.btnSmall, background: "#3d1515", color: "#ff7a59" }} onClick={() => del(p.id)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const S = {
  label: { display: "block", color: "#8696a0", fontSize: 12, marginBottom: 6 },
  input: { width: "100%", background: "#182229", border: "1px solid #2a3942", color: "#e9edef", padding: "9px 12px", borderRadius: 8, fontSize: 13, boxSizing: "border-box", fontFamily: "inherit" },
  btnPrimary: { background: "#00a884", color: "#fff", border: "none", padding: "10px 22px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 },
  btnSecondary: { background: "#2a3942", color: "#e9edef", border: "none", padding: "10px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13 },
  btnSmall: { background: "#2a3942", color: "#e9edef", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer", fontSize: 12 },
};
