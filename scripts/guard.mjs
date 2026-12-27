// Usage: node guard.mjs <base-ref> <tests-commit> <task-id>
import { execFileSync } from "node:child_process";

const [base, testsCommit, task] = process.argv.slice(2);
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);
const changedSince = (ref) => [
  ...git("diff", "--name-only", "--no-renames", ref),
  ...git("ls-files", "--others", "--exclude-standard"),
];

const PROTECTED = /^(\.github|\.claude|scripts|spec|tasks)\/|^(CLAUDE\.md|vitest\.config\.ts|tsconfig\.json|\.gitignore)$/;
const ownTest = `tests/acceptance/${task}.test.ts`;

const violations = [
  ...changedSince(base).filter((f) => PROTECTED.test(f) || (f.startsWith("tests/acceptance/") && f !== ownTest)),
  ...changedSince(testsCommit).filter((f) => f.startsWith("tests/acceptance/")),
];
if (violations.length > 0) {
  console.error(`שינוי אסור בקבצים מוגנים:\n${[...new Set(violations)].join("\n")}`);
  process.exit(1);
}
