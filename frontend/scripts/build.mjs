import { copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const frontendDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const outputDirectory = path.join(frontendDirectory, "dist");

rmSync(outputDirectory, { recursive: true, force: true });
mkdirSync(outputDirectory, { recursive: true });
copyFileSync(
  path.join(frontendDirectory, "index.html"),
  path.join(outputDirectory, "index.html"),
);
cpSync(
  path.join(frontendDirectory, "src"),
  path.join(outputDirectory, "src"),
  { recursive: true },
);
cpSync(
  path.join(frontendDirectory, "public"),
  path.join(outputDirectory, "public"),
  { recursive: true },
);

console.log(`Built static frontend in ${outputDirectory}`);
