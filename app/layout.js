"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "📊 ড্যাশবোর্ড" },
  { href: "/products", label: "📦 প্রোডাক্ট" },
  { href: "/ai-settings", label: "🤖 AI নির্দেশনা" },
];

export default function RootLayout({ children }) {
  const [token, setToken] = useState("");
  const [authed, setAuthed] = useState(false);
  const [input, setInput] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    const saved = localStorage.getItem("wa_admin_token");
    if (saved) { setToken(saved); setAuthed(true); }
  }, []);

  if (!authed) {
    return (
      <html lang="bn">
        <body style={S.body}>
          <div style={S.loginWrap}>
            <div style={S.loginBox}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <span style={S.dot} />
                <h1 style={{ margin: 0, fontSize: 18 }}>WA AI Sales Agent</h1>
              </div>
              <p style={{ color: "#8696a0", marginBottom: 16 }}>Admin Token দিয়ে প্রবেশ করুন</p>
              <input
                type="password"
                placeholder="ADMIN_TOKEN"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    localStorage.setItem("wa_admin_token", input);
                    setToken(input);
                    setAuthed(true);
                  }
                }}
                style={S.input}
              />
              <button
                style={S.btnPrimary}
                onClick={() => {
                  localStorage.setItem("wa_admin_token", input);
                  setToken(input);
                  setAuthed(true);
                }}
              >
                প্রবেশ করুন
              </button>
            </div>
          </div>
        </body>
      </html>
    );
  }

  return (
    <html lang="bn">
      <body style={S.body}>
        <div style={S.layout}>
          {/* Sidebar */}
          <aside style={S.sidebar}>
            <div style={{ padding: "20px 16px 12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
                <span style={S.dot} />
                <span style={{ fontWeight: 700, fontSize: 14 }}>WA AI Sales</span>
              </div>
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} style={{
                  ...S.navItem,
                  background: pathname === n.href ? "#2a3942" : "transparent",
                  color: pathname === n.href ? "#e9edef" : "#8696a0",
                }}>
                  {n.label}
                </Link>
              ))}
            </div>
            <div style={{ padding: "0 16px 20px", marginTop: "auto" }}>
              <button style={S.btnLogout} onClick={() => {
                localStorage.removeItem("wa_admin_token");
                setAuthed(false);
              }}>
                🚪 লগআউট
              </button>
            </div>
          </aside>

          {/* Main */}
          <main style={S.main}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}

const S = {
  body: { margin: 0, background: "#0b141a", color: "#e9edef", fontFamily: "-apple-system, Segoe UI, Roboto, 'Hind Siliguri', sans-serif", minHeight: "100vh" },
  layout: { display: "flex", minHeight: "100vh" },
  sidebar: { width: 220, background: "#111b21", borderRight: "1px solid #2a3942", display: "flex", flexDirection: "column", flexShrink: 0 },
  main: { flex: 1, padding: 28, overflowY: "auto" },
  dot: { width: 10, height: 10, borderRadius: "50%", background: "#25d366", boxShadow: "0 0 8px #25d366", display: "inline-block", flexShrink: 0 },
  navItem: { display: "block", padding: "10px 14px", borderRadius: 8, marginBottom: 4, textDecoration: "none", fontSize: 14, transition: "background 0.15s" },
  input: { width: "100%", background: "#2a3942", border: "1px solid #3b4a54", color: "#e9edef", padding: "10px 12px", borderRadius: 8, fontSize: 14, marginBottom: 12, boxSizing: "border-box" },
  btnPrimary: { width: "100%", background: "#00a884", color: "#fff", border: "none", padding: "11px", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 },
  btnLogout: { width: "100%", background: "#2a3942", color: "#8696a0", border: "none", padding: "9px", borderRadius: 8, cursor: "pointer", fontSize: 13 },
  loginWrap: { display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" },
  loginBox: { background: "#111b21", border: "1px solid #2a3942", borderRadius: 12, padding: 28, width: 340 },
};
