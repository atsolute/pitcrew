// Tests the restore helper that ships with the skill: node scripts/agents-setup.test.mjs
// A stand-in replaces npx, so nothing is downloaded and no real folder is touched.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";

const root = mkdtempSync(join(tmpdir(), "agents-setup-test-"));
try {
  const bin = join(root, "bin");
  mkdirSync(bin);
  // Writes the skill the lock names. BROKEN leaves a link to nothing in it, so that copying it
  // fails halfway, and then makes the file it names, which shows that the link could be made.
  writeFileSync(join(bin, "npx.mjs"), `import fs from "node:fs";
for (const name of Object.keys(JSON.parse(fs.readFileSync("skills-lock.json", "utf8")).skills)) {
  const dir = ".agents/skills/" + name;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + "/SKILL.md", "# " + name);
  if (process.env.BROKEN) {
    fs.symlinkSync("gone", dir + "/z-guide", "file");
    fs.writeFileSync(process.env.BROKEN, "");
  } else fs.writeFileSync(dir + "/z-guide", "guide");
}`);
  writeFileSync(join(bin, "npx.cmd"), `@"${process.execPath}" "%~dp0npx.mjs"\r\n`);
  writeFileSync(join(bin, "npx"), `#!/bin/sh\nexec "${process.execPath}" "${join(bin, "npx.mjs")}"\n`);
  chmodSync(join(bin, "npx"), 0o755);

  const project = (name) => {
    const dir = join(root, name);
    mkdirSync(join(dir, "scripts"), { recursive: true });
    cpSync(join(import.meta.dirname, "../skills/pitcrew/assets/agents-setup.mjs"), join(dir, "scripts/agents-setup.mjs"));
    writeFileSync(join(dir, "skills-lock.json"), JSON.stringify({ version: 2, skills: { alpha: { source: "a/b", sourceType: "github" } } }));
    return dir;
  };
  const run = (dir, extra = {}) => {
    const { PATH, Path, ...rest } = process.env;
    return spawnSync(process.execPath, [join(dir, "scripts/agents-setup.mjs")], { encoding: "utf8", timeout: 30000,
      env: { ...rest, HOME: root, USERPROFILE: root, PATH: [bin, PATH ?? Path].join(delimiter), ...extra } });
  };
  const has = (dir, file) => existsSync(join(dir, file));

  const fresh = project("fresh");
  assert.equal(run(fresh).status, 0);
  for (const tree of [".agents", ".claude"]) assert.ok(has(fresh, `${tree}/skills/alpha/z-guide`), `${tree} has the whole skill`);

  // A copy that fails halfway leaves no skill behind, so the next run restores it whole.
  const halfway = project("halfway");
  const linked = join(root, "linked");
  assert.notEqual(run(halfway, { BROKEN: linked }).status, 0);
  assert.ok(existsSync(linked), "this computer may not make file links, so the failed copy was not tested (Windows: turn on Developer Mode)");
  assert.ok(!has(halfway, ".agents/skills/alpha"), "a failed copy leaves no half skill");
  assert.equal(run(halfway).status, 0);
  assert.ok(has(halfway, ".claude/skills/alpha/z-guide"), "the next run restores the whole skill");
  assert.deepEqual(readdirSync(halfway).filter((f) => f.startsWith(".agents-setup-")), []);

  const empty = project("empty");
  mkdirSync(join(empty, ".agents/skills/alpha"), { recursive: true });
  writeFileSync(join(empty, ".agents/skills/alpha/SKILL.md"), "");
  assert.notEqual(run(empty).status, 0, "an empty SKILL.md is not a skill");

  const blocked = project("blocked");
  mkdirSync(dirname(join(blocked, ".claude/skills/alpha")), { recursive: true });
  writeFileSync(join(blocked, ".claude/skills/alpha"), "in the way");
  assert.notEqual(run(blocked).status, 0, "a file in the way of the link is reported");
  console.log("agents-setup: a fresh restore, a failed copy, an empty SKILL.md and a blocked link behave.");
} finally {
  rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
