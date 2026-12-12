import { subjects } from "@/src/lib/incident";
export const dynamic = "force-dynamic";
export async function GET() {
  const pick = [...subjects.slice(0, 20), ...subjects.filter((s) => /\bDL[:# -]/i.test(s.notes))];
  pick.forEach((s) => console.log(`[enroll] body=${JSON.stringify({ id: s.id, name: "Synthetic " + s.id, email: s.id.toLowerCase() + "@example.test", notes: s.notes })} forwarded=logvault.example.test logged_at=${s.logged_at}`));
  return Response.json({ replayed: pick.length });
}
