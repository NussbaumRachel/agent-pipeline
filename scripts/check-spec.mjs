import { readFileSync, readdirSync } from "node:fs";
import { checkProject, loadTasks } from "./lib.mjs";

const spec = Object.fromEntries(
  readdirSync("spec").map((name) => [name, readFileSync(`spec/${name}`, "utf8")]),
);
const errors = checkProject(spec, loadTasks());
for (const error of errors) console.error(error);
console.log(errors.length === 0 ? "האפיון תקין" : `נמצאו ${errors.length} בעיות`);
process.exitCode = errors.length === 0 ? 0 : 1;
