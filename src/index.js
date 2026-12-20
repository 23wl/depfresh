import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

export function listDeps(cwd) {
  const pkgPath = path.join(cwd, "package.json");
  if (!fs.existsSync(pkgPath)) return null;
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  return Object.entries(deps).map(([name, version]) => ({ name, version, dev: !!(pkg.devDependencies && pkg.devDependencies[name]) }));
}

function main(argv) {
  const cwd = argv.includes("--cwd") ? argv[argv.indexOf("--cwd") + 1] : process.cwd();
  const deps = listDeps(cwd);
  if (!deps) { console.log("No package.json found."); process.exit(1); }
  if (deps.length === 0) { console.log("No dependencies declared."); return { deps }; }
  console.log(`Found ${deps.length} dependency(ies):`);
  for (const d of deps) console.log(`  ${d.dev ? "[dev] " : ""}${d.name} ${d.version}`);
  // Try npm outdated (optional, may fail offline)
  try {
    const out = execSync("npm outdated --json", { cwd, encoding: "utf8", stdio: ["pipe","pipe","pipe"] });
    const json = JSON.parse(out || "{}");
    const outdated = Object.keys(json);
    if (outdated.length) {
      console.log(`\n${outdated.length} outdated:`);
      for (const n of outdated) console.log(`  ${n}: ${json[n].current} -> ${json[n].latest}`);
    } else console.log("\nAll up to date (according to npm).");
  } catch (e) {
    // npm outdated exits 1 when outdated; try parse stdout
    try {
      const json = JSON.parse(e.stdout || "{}");
      const outdated = Object.keys(json);
      if (outdated.length) {
        console.log(`\n${outdated.length} outdated:`);
        for (const n of outdated) console.log(`  ${n}: ${json[n].current} -> ${json[n].latest}`);
      }
    } catch {}
  }
  return { deps };
}

export { main };
export default main;
