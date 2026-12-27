import { describe, expect, it } from "vitest";
import { checkProject, pickNext } from "../scripts/lib.mjs";

const task = (id: string, extra = {}) => ({ id, file: `tasks/${id}.yaml`, requirement: "REQ-001", status: "pending", depends_on: [] as string[], ...extra });
const spec = { "04-flows.md": "REQ-001", "09-acceptance.md": "REQ-001", "open-questions.md": "" };

describe("pickNext", () => {
  const tasks = [task("TASK-001"), task("TASK-002", { depends_on: ["TASK-001"] }), task("TASK-003")];

  it("picks the first ready task", () => expect(pickNext(tasks)).toBe("TASK-001"));
  it("skips a blocked task and its dependants", () =>
    expect(pickNext(tasks, { blocked: ["TASK-001"] })).toBe("TASK-003"));
  it("waits while a PR is in flight", () => expect(pickNext(tasks, { inFlight: ["TASK-001"] })).toBeNull());
});

describe("checkProject", () => {
  it("accepts a complete spec", () => expect(checkProject(spec, [task("TASK-001")])).toEqual([]));
  it("reports blocking questions", () =>
    expect(checkProject({ ...spec, "open-questions.md": "[חוסם] מי מאשר?" }, [])).toHaveLength(1));
  it("reports dependency cycles", () =>
    expect(checkProject(spec, [task("TASK-001", { depends_on: ["TASK-001"] })]).length).toBeGreaterThan(0));
});
