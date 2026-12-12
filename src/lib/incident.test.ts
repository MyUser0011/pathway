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
