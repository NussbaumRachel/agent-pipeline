import { readFileSync, writeFileSync } from "node:fs";

const file = `tasks/${process.argv[2]}.yaml`;
writeFileSync(file, readFileSync(file, "utf8").replace(/^status:.*$/m, "status: done"));
