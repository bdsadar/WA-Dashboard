"use client";
import { useEffect, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

function StatCard({ label, value, color, sub }) {
  return (
    <div style={{ background: "#111b21", border: "1px solid #2a3942", borderRadius: 12, padding: "20px 24px" }}>
      <div style={{ color: "#8696a0", fontSize: 13, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 36, fontWeight: 700, color: color || "#e9edef" }}>{value}</div>
      {sub && <div style={{ color: "#667781", fontSize: 12, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState([]);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const token = localStorage.getItem("wa_admin_token");
    const res = await fetch(`/api/stats?days=${days}`, {
      headers: { "x-admin-token": token },
    });
    if (res.ok) {
      const data = await res.json();
      setStats(data.stats || []);
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [days]);

  const today = stats[stats.length - 1] || {};
  const totals = stats.reduce(
    (acc, d) => ({
      leads: acc.leads + (d.leads || 0),
      hotLeads: acc.hotLeads + (d.hotLeads || 0),
      orders: acc.orders + (d.orders || 0),
      revenue: acc.revenue + (d.revenue || 0),
    }),
    { leads: 0, hotLeads: 0, orders: 0, revenue: 0 }
  );
  const convRate = totals.leads ? Math.round((totals.orders / totals.leads) * 100) : 0;

  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const fmtDate = (s) => {
    if (!s) return "";
    const [, m, d] = s.split("-");
    return `${d}/${m}`;
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>📊 ড্যাশবোর্ড</h1>
        <div style={{ display: "flex", gap: 8 }}>
          {[7, 14, 30].map((d) => (
            <button key={d} onClick={() => setDays(d)} style={{
              background: days === d ? "#00a884" : "#2a3942",
              color: "#e9edef", border: "none", padding: "7px 14px",
              borderRadius: 8, cursor: "pointer", fontSize: 13,
            }}>
              {d} দিন
            </button>
          ))}
          <button onClick={load} style={{ background: "#2a3942", color: "#e9edef", border: "none", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>
            🔄 রিফ্রেশ
          </button>
        </div>
      </div>

      {/* আজকের Stats */}
      <div style={{ marginBottom: 12 }}>
        <span style={{ color: "#8696a0", fontSize: 13 }}>আজকের পরিসংখ্যান</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 28 }}>
        <StatCard label="Today's Leads" value={today.leads || 0} />
        <StatCard label="Hot Leads" value={today.hotLeads || 0} color="#ff7a59" />
        <StatCard label="Orders" value={today.orders || 0} color="#25d366" />
        <StatCard label="Conversion Rate"
          value={today.leads ? Math.round((today.orders / today.leads) * 100) + "%" : "0%"}
          color="#ffd166" />
        <StatCard label="Revenue" value={"৳" + fmt(today.revenue || 0)} color="#a29bfe" />
      </div>

      {/* মোট Stats */}
      <div style={{ marginBottom: 12 }}>
        <span style={{ color: "#8696a0", fontSize: 13 }}>সর্বমোট ({days} দিন)</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 32 }}>
        <StatCard label="মোট Leads" value={totals.leads} />
        <StatCard label="মোট Hot Leads" value={totals.hotLeads} color="#ff7a59" />
        <StatCard label="মোট Orders" value={totals.orders} color="#25d366" />
        <StatCard label="Avg Conversion" value={convRate + "%"} color="#ffd166" />
        <StatCard label="মোট Revenue" value={"৳" + fmt(totals.revenue)} color="#a29bfe" />
      </div>

      {loading ? (
        <div style={{ color: "#667781", textAlign: "center", padding: 40 }}>লোড হচ্ছে...</div>
      ) : (
        <>
          {/* Revenue Chart */}
          <div style={{ background: "#111b21", border: "1px solid #2a3942", borderRadius: 12, padding: 20, marginBottom: 20 }}>
            <div style={{ color: "#aebac1", fontSize: 14, marginBottom: 16, fontWeight: 600 }}>রেভেনিউ (৳)</div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={stats.map((d) => ({ ...d, date: fmtDate(d.date) }))}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a29bfe" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a29bfe" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3942" />
                <XAxis dataKey="date" tick={{ fill: "#667781", fontSize: 11 }} />
                <YAxis tick={{ fill: "#667781", fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#182229", border: "1px solid #2a3942", borderRadius: 8 }} />
                <Area type="monotone" dataKey="revenue" stroke="#a29bfe" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Leads & Orders Chart */}
          <div style={{ background: "#111b21", border: "1px solid #2a3942", borderRadius: 12, padding: 20 }}>
            <div style={{ color: "#aebac1", fontSize: 14, marginBottom: 16, fontWeight: 600 }}>লিড ও অর্ডার</div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={stats.map((d) => ({ ...d, date: fmtDate(d.date) }))}>
                <defs>
                  <linearGradient id="lead" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00a884" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00a884" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="hot" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff7a59" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff7a59" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3942" />
                <XAxis dataKey="date" tick={{ fill: "#667781", fontSize: 11 }} />
                <YAxis tick={{ fill: "#667781", fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#182229", border: "1px solid #2a3942", borderRadius: 8 }} />
                <Area type="monotone" dataKey="leads" stroke="#00a884" fill="url(#lead)" strokeWidth={2} name="Leads" />
                <Area type="monotone" dataKey="hotLeads" stroke="#ff7a59" fill="url(#hot)" strokeWidth={2} name="Hot Leads" />
                <Area type="monotone" dataKey="orders" stroke="#ffd166" fill="none" strokeWidth={2} strokeDasharray="4 2" name="Orders" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
