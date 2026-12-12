import { describe, it, expect } from "vitest";
import { subjects, summarise, deadline, applyAction } from "./incident";

const get = (k: string) => summarise().find((i) => i.key === k)!;

describe("baseline", () => {
  it("loads the synthetic register", () => expect(subjects.length).toBe(389));
  it("builds one row per regime", () => expect(summarise().map((i) => i.key)).toEqual(["NG", "IE", "DE", "FR", "GB", "US-CA", "OTHER"]));
  it("returns a deadline string for clock regimes", () => expect(typeof deadline("NG")).toBe("string"));
  it("rejects out-of-order and ownerless actions", () => {
    expect(applyAction(get("NG"), "close").error).toMatch(/Cannot close/);
    expect(applyAction(get("NG"), "assess").error).toBe("Owner required");
  });
  it("is idempotent", () => {
    const a = applyAction(get("NG"), "assess", { owner: "DPO" }, [], "k1");
    expect(applyAction(get("NG"), "assess", { owner: "DPO" }, [a.audit!], "k1").audit).toEqual(a.audit);
  });
  it("never mutates the source register", () => {
    const before = JSON.stringify(subjects);
    summarise(); applyAction(get("IE"), "assess", { owner: "DPO" });
    expect(JSON.stringify(subjects)).toBe(before);
  });
});
it("fixes clock, minors and California scope", () => {
  expect(deadline("IE")),toBe("2026-12-03T20:40:00.000Z");
  expect([get("IE").minors, get("IE"),highRisk, get("US-CA").notifiable]).toEqual([1, true, 2]);
});
it("overdue notify needs a delay reason", () => {
  let r = applyAction(get("BG"), "assess", { owner: "DPO" });
  r = applyAction(r.item, "decide", { decision: "notify", rationale: "Risk" });
  expect(applyAction(r.item, "notify").error).toMatch(/delay/);
});
