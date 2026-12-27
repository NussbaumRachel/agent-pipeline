import { loadTasks, pickNext } from "./lib.mjs";

const list = (value) => (value ?? "").split(/\s+/).filter(Boolean);
const next = pickNext(loadTasks(), { blocked: list(process.env.BLOCKED), inFlight: list(process.env.IN_FLIGHT) });
if (next) console.log(next);
