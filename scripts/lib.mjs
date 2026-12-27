import { readFileSync, readdirSync } from "node:fs";
import { parse } from "yaml";

export function loadTasks(dir = "tasks") {
  return readdirSync(dir)
    .filter((name) => name.endsWith(".yaml"))
    .sort()
    .map((name) => ({ file: `${dir}/${name}`, ...parse(readFileSync(`${dir}/${name}`, "utf8")) }));
}

/**
 * @param {any[]} tasks
 * @param {{ blocked?: string[], inFlight?: string[] }} [queue]
 */
export function pickNext(tasks, { blocked = [], inFlight = [] } = {}) {
  // One task at a time: a PR that is waiting to merge holds the queue unless it is blocked.
  if (inFlight.some((id) => !blocked.includes(id))) return null;
  const done = new Set(tasks.filter((t) => t.status === "done").map((t) => t.id));
  return (
    tasks.find(
      (t) => !done.has(t.id) && !blocked.includes(t.id) && (t.depends_on ?? []).every((d) => done.has(d)),
    )?.id ?? null
  );
}

export function checkProject(specFiles, tasks) {
  const errors = [];
  const ids = (text) => new Set(text.match(/REQ-\d{3}/g) ?? []);
  const required = ids(
    Object.entries(specFiles)
      .filter(([name]) => /^0[1-8]-/.test(name))
      .map(([, text]) => text)
      .join("\n"),
  );
  const accepted = ids(specFiles["09-acceptance.md"] ?? "");

  if (required.size === 0) errors.push("אין אף דרישה (REQ-NNN) באפיון");
  for (const req of required) if (!accepted.has(req)) errors.push(`${req}: אין קריטריון קבלה`);
  for (const line of (specFiles["open-questions.md"] ?? "").split("\n"))
    if (line.startsWith("[חוסם]")) errors.push(`שאלה חוסמת: ${line}`);

  const taskIds = new Set(tasks.map((t) => t.id));
  for (const t of tasks) {
    if (!t.file.endsWith(`/${t.id}.yaml`)) errors.push(`${t.file}: המזהה לא תואם לשם הקובץ`);
    if (!required.has(t.requirement)) errors.push(`${t.id}: דרישה לא קיימת ${t.requirement}`);
    for (const d of t.depends_on ?? []) if (!taskIds.has(d)) errors.push(`${t.id}: תלות לא קיימת ${d}`);
  }
  if (tasks.length > 0)
    for (const req of required)
      if (!tasks.some((t) => t.requirement === req)) errors.push(`${req}: אין משימה`);

  const state = new Map();
  const visit = (id) => {
    if (state.get(id) === "done") return;
    if (state.get(id) === "open") return void errors.push(`תלות מעגלית סביב ${id}`);
    state.set(id, "open");
    for (const d of tasks.find((t) => t.id === id)?.depends_on ?? []) visit(d);
    state.set(id, "done");
  };
  for (const id of taskIds) visit(id);
  return errors;
}
