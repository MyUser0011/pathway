import register from "../../data/register.json";
import matrix from "../../data/matrix.json";

export type Subject = { id: string; crm_country: string; dob_crm: string; dob_app: string; logged_at: string; notes: string };
export type State = "Detected" | "Assessed" | "Decision Recorded" | "Delayed – reasons documented" | "Notified" | "Closed";
export type Item = { key: string; label: string; authority: string; subjects: number; notifiable: number; preDpa: number; minors: number; govId: number; highRisk: boolean; state: State; owner?: string; decision?: "notify" | "no-notify"; rationale?: string; subjectNotice?: "send" | "not-required"; delayReason?: string };
export type Audit = { key: string; at: string; actor: string; action: string; jurisdiction: string };

export const DPA_EFFECTIVE = "2026-11-25T00:00:00+01:00";
export const TICKET_AWARE_AT = "2026-12-02T09:10:00+01:00";
export const SCENARIO_NOW = "2026-12-04T10:00:00+01:00";
export const EVIDENCE = [
  { source: "commit", at: "2026-11-30T21:40:00+01:00"},
];
export const awareAt = EVIDENCE.map((e) => e.at).sort((a, b) => +new Date(a) - +new Date(b))[0];
const H = 3600_000;
export const subjects = register as Subject[];

export function ageOn(dob: string, on: string) {
  const d = new Date(dob), n = new Date(on);
  let a = n.getFullYear() - d.getFullYear();
  if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--;
  return a;
}

export function summarise(list: Subject[] = subjects): Item[] {
  return Object.entries(matrix.regimes).map(([key, r]) => {
    const rows = list.filter((s) => s.crm_country === key);
    const minors = rows.filter((s) => ageOn(s.dob_app, SCENARIO_NOW) < 18).length;
    const govId = rows.filter((s) => /\bDL[:# -]/i.test(s.notes)).length;
    return {
      key, label: r.label, authority: r.authority, subjects: rows.length,
      notifiable: key === "US-CA" ? govId : rows.length,
      preDpa: rows.filter((s) => new Date(s.logged_at) < new Date(DPA_EFFECTIVE)).length,
      minors, govId, highRisk: minors > 0 || govId > 0, state: "Detected" as State,
    };
  });
}

export function deadline(key: string): string | null {
  if (!(matrix.regimes as any)[key].clock) return null;
  return new Date(new Date(awareAt).getTime() + matrix.clock_hours * H).toISOString();
}

export function clockStatus(dl: string | null, now = SCENARIO_NOW) {
  if (!dl) return "n/a";
  const left = new Date(dl).getTime() - new Date(now).getTime();
  return left < 0 ? "overdue" : left < matrix.due_soon_hours * H ? "due soon" : "on time";
}

const DELAYED: State = "Delayed – reasons documented";
const FLOW: Record<string, { from: State[]; to: State }> = {
  assess: { from: ["Detected"], to: "Assessed" },
  decide: { from: ["Assessed"], to: "Decision Recorded" },
  "justify-delay": { from: ["Decision Recorded"], to: DELAYED },
  notify: { from: ["Decision Recorded", DELAYED], to: "Notified" },
  close: { from: ["Decision Recorded", "Notified"], to: "Closed" },
};

export function applyAction(item: Item, action: string, p: Partial<Item> = {}, audit: Audit[] = [], key = "", now = SCENARIO_NOW): { item: Item; audit?: Audit; error?: string } {
  const dup = key ? audit.find((a) => a.key === key) : undefined;
  if (dup) return { item, audit: dup };
  const step = FLOW[action];
  if (!step) return { item, error: `Unknown action "${action}"` };
  if (!step.from.includes(item.state)) return { item, error: `Cannot ${action} from ${item.state}` };
  const n = { ...item, ...p };
  const late = clockStatus(deadline(item.key), now) === "overdue";
  const err =
    (action === "assess" && !n.owner && "Owner required") ||
    (action === "decide" && (!n.decision || !n.rationale) && "Decision and rationale required") ||
    (action === "decide" && n.highRisk && !n.subjectNotice && "Subject notice decision required") || 
    (action === "justify-delay" && !late && "Not overdue, no delay to justify") ||
    (action === "justify-delay" && !n.delayReason && "Delay reason required") ||
    (action === "notify" && n.decision !== "notify" && "Decision was not to notify") ||
    (action === "notify" && late && item.state !== DELAYED && "Overdue: record the delay reason first") ||
    (action === "close" && n.decision === "notify" && item.state !== "Notified" && "Notify before closing");
  if (err) return { item, error: err };
  return { item: { ...n, state: step.to }, audit: { key, at: now, actor: n.owner ?? "unknown", action, jurisdiction: item.key } };
}
