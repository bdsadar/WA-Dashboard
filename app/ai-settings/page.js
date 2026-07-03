"use client";
import { useEffect, useState } from "react";

const DEFAULTS = { shopName: "", shopPolicy: "", customInstructions: "", greetingMessage: "", closingMessage: "" };

function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", color: "#aebac1", fontWeight: 600, marginBottom: 4, fontSize: 14 }}>{label}</label>
      {hint && <p style={{ color: "#667781", fontSize: 12, margin: "0 0 8px" }}>{hint}</p>}
      {children}
    </div>
  );
}

export default function AISettingsPage() {
  const [form, setForm] = useState(DEFAULTS);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const token = () => localStorage.getItem("wa_admin_token");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    fetch("/api/ai-settings", { headers: { "x-admin-token": token() } })
      .then((r) => r.json())
      .then((d) => setForm(d.settings || DEFAULTS));
  }, []);

  async function save() {
    setLoading(true);
    await fetch("/api/ai-settings", {
      method: "POST",
      headers: { "x-admin-token": token(), "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    setLoading(false);
  }

  return (
    <div>
      <h1 style={{ margin: "0 0 8px", fontSize: 22 }}>🤖 AI নির্দেশনা</h1>
      <p style={{ color: "#8696a0", fontSize: 13, margin: "0 0 28px" }}>
        এখানে যা লিখবেন, AI সবসময় প্রতিটা কথোপকথনে মাথায় রেখে কাজ করবে।
      </p>

      <div style={{ background: "#111b21", border: "1px solid #2a3942", borderRadius: 12, padding: 24, maxWidth: 760 }}>

        <Field label="দোকানের নাম" hint="AI নিজের পরিচয় দেওয়ার সময় এই নাম ব্যবহার করবে।">
          <input style={S.input} placeholder="যেমন: Sadar Mart" value={form.shopName} onChange={set("shopName")} />
        </Field>

        <Field label="শপ পলিসি / নিয়মকানুন"
          hint="ডেলিভারি চার্জ, পেমেন্ট পদ্ধতি, রিটার্ন পলিসি — যা AI কাস্টমারকে জানাবে।">
          <textarea style={{ ...S.input, minHeight: 100 }}
            placeholder={"ডেলিভারি চার্জ ৬০ টাকা অগ্রিম বিকাশে দিতে হবে।\nঢাকার বাইরে ডেলিভারি ৩-৫ কার্যদিবস।\n৭ দিনের মধ্যে রিটার্ন করা যাবে।"}
            value={form.shopPolicy} onChange={set("shopPolicy")} />
        </Field>

        <Field label="কাস্টম নির্দেশনা (AI এর আচরণ নিয়ন্ত্রণ)"
          hint="AI কে সরাসরি নির্দেশ দিন — কীভাবে কথা বলবে, কী বলবে, কী বলবে না।">
          <textarea style={{ ...S.input, minHeight: 120 }}
            placeholder={"- দাম কমাতে পারবে না, সর্বোচ্চ ৫০ টাকা ছাড় দিতে পারবে।\n- কখনো প্রতিযোগী ব্র্যান্ডের নাম নেবে না।\n- কাস্টমার রাগী হলে বিনয়ের সাথে শান্ত করো।\n- অর্ডার নিশ্চিত হলে ডেলিভারি ২-৩ দিনের কথা বলো।"}
            value={form.customInstructions} onChange={set("customInstructions")} />
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Field label="স্বাগত বার্তা (নতুন চ্যাট শুরুতে)" hint="নতুন কাস্টমার প্রথম মেসেজ পাঠালে এটা দিয়ে শুরু করবে।">
            <textarea style={{ ...S.input, minHeight: 80 }}
              placeholder="আস-সালামু আলাইকুম! আমাদের Sadar Mart এ স্বাগতম 😊 কীভাবে সাহায্য করতে পারি?"
              value={form.greetingMessage} onChange={set("greetingMessage")} />
          </Field>

          <Field label="সমাপ্তি বার্তা (অর্ডার কনফার্মের পর)" hint="অর্ডার কনফার্ম হওয়ার পর AI এই বার্তা দিয়ে শেষ করবে।">
            <textarea style={{ ...S.input, minHeight: 80 }}
              placeholder="অর্ডারটি কনফার্ম হয়েছে 🎉 ইনশাআল্লাহ ২-৩ দিনের মধ্যে ডেলিভারি পাবেন। ধন্যবাদ!"
              value={form.closingMessage} onChange={set("closingMessage")} />
          </Field>
        </div>

        {saved && <div style={{ color: "#25d366", marginBottom: 12, fontSize: 13 }}>✅ সেভ হয়েছে — Extension পরের API কলেই নতুন সেটিংস পাবে</div>}

        <button style={S.btnPrimary} onClick={save} disabled={loading}>
          {loading ? "সেভ হচ্ছে..." : "💾 সেভ করুন"}
        </button>
      </div>

      {/* Extension integration info */}
      <div style={{ background: "#111b21", border: "1px solid #2a3942", borderRadius: 12, padding: 20, marginTop: 20, maxWidth: 760 }}>
        <div style={{ fontWeight: 600, marginBottom: 10, color: "#aebac1" }}>📌 Extension সংযোগ</div>
        <p style={{ color: "#8696a0", fontSize: 13, margin: "0 0 10px" }}>
          Extension এর popup এ "Vercel App URL" ফিল্ডে আপনার Vercel অ্যাপের URL এবং একই ADMIN_TOKEN দিয়ে সংযোগ করুন। এরপর থেকে প্রোডাক্ট ও AI নির্দেশনা সবই এই ড্যাশবোর্ড থেকে নিয়ন্ত্রণ করা যাবে।
        </p>
        <div style={{ background: "#182229", borderRadius: 8, padding: "10px 14px", fontFamily: "monospace", fontSize: 13, color: "#a29bfe" }}>
          আপনার Vercel URL: <span style={{ color: "#e9edef" }}>https://your-app.vercel.app</span>
        </div>
      </div>
    </div>
  );
}

const S = {
  input: { width: "100%", background: "#182229", border: "1px solid #2a3942", color: "#e9edef", padding: "9px 12px", borderRadius: 8, fontSize: 13, boxSizing: "border-box", fontFamily: "inherit", resize: "vertical" },
  btnPrimary: { background: "#00a884", color: "#fff", border: "none", padding: "12px 28px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 },
};
