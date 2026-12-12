"use client";
import { useEffect, useState } from "react";
const T = `# Incident report – INC-2026-041

## 1. Summary

## 2. Findings

## 3. Containment and decisions

## 4. Evidence and limitations
`;
export default function Report() {
  const [t, setT] = useState(T);
  useEffect(() => { try { setT(localStorage.getItem("report") ?? T); } catch {} }, []);
  const save = (v: string) => { setT(v); try { localStorage.setItem("report", v); } catch {} };
  return <main style={{ padding: 24 }}><h1>Incident report</h1><textarea value={t} onChange={(e) => save(e.target.value)} style={{ width: "100%", height: 520, fontFamily: "monospace" }} /></main>;
}
