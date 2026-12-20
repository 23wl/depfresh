import fs from "node:fs";
import path from "node:path";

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
  return { deps };
}

export { main };
export default main;
