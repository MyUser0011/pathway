"use client";
import { useState } from "react";
import { summarise, deadline, clockStatus, Item, Audit } from "@/src/lib/incident";

export default function Page() {
  const [items, setItems] = useState<Item[]>(() => summarise());
  const [audit, setAudit] = useState<Audit[]>([]);
  const [err, setErr] = useState("");
  const [form, setForm] = useState<Record<string, Partial<Item>>>({});
  const set = (k: string, v: Partial<Item>) => setForm((f) => ({ ...f, [k]: { ...f[k], ...v } }));

  async function act(item: Item, action: string) {
    const key = `${item.key}:${action}:${item.state}`;
    const res = await fetch("/api/transition", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item, action, payload: form[item.key] ?? {}, audit, key }) });
    const r = await res.json();
    if (r.error) return setErr(`${item.label}: ${r.error}`);
    setErr("");
    setItems((xs) => xs.map((x) => (x.key === item.key ? r.item : x)));
    if (r.audit) setAudit((a) => (a.some((e) => e.key === r.audit.key) ? a : [...a, r.audit]));
  }

  return (
    <main style={{ padding: 24, fontFamily: "system-ui", fontSize: 13 }}>
      <h1>Breach Notification Decisions – INC-2026-041 (synthetic)</h1>
      {err && <p role="alert" style={{ color: "crimson" }}>{err}</p>}
      <table border={1} cellPadding={5} style={{ borderCollapse: "collapse" }}>
        <thead><tr>{["Jurisdiction", "Authority", "Subjects", "Notifiable", "Pre-DPA", "Minors", "Gov ID", "High risk", "Deadline", "Clock", "State", "Inputs", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {items.map((i) => {
            const dl = deadline(i.key);
            return (
              <tr key={i.key}>
                <td>{i.label}</td><td>{i.authority}</td><td>{i.subjects}</td><td>{i.notifiable}</td><td>{i.preDpa}</td><td>{i.minors}</td><td>{i.govId}</td>
                <td>{i.highRisk ? "HIGH RISK" : "-"}</td><td>{dl ?? "n/a"}</td><td>{clockStatus(dl)}</td><td>{i.state}</td>
                <td>
                  <input placeholder="owner" onChange={(e) => set(i.key, { owner: e.target.value })} />{" "}
                  <select onChange={(e) => set(i.key, { decision: e.target.value as any })}><option value="">decision</option><option value="notify">notify</option><option value="no-notify">no-notify</option></select>{" "}
                  <input placeholder="rationale" onChange={(e) => set(i.key, { rationale: e.target.value })} />{" "}
                  <select onChange={(e) => set(i.key, { subjectNotice: e.target.value as any })}><option value="">subject notice</option><option value="send">send</option><option value="not-required">not-required</option></select>{" "}
                  <input placeholder="delay reason" onChange={(e) => set(i.key, { delayReason: e.target.value })} />
                </td>
                <td>{["assess", "decide", "justify-delay", "notify", "close"].map((a) => <button key={a} onClick={() => act(i, a)}>{a}</button>)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h2>Audit history</h2>
      <ol>{audit.map((a) => <li key={a.key}>{a.at} – {a.jurisdiction} – {a.action} – {a.actor}</li>)}</ol>
    </main>
  );
}
