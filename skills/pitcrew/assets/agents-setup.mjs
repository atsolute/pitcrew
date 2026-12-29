// Installs the agent skills this project uses, on a new machine or after a fresh clone: `npm run agents:setup`
// (add "agents:setup": "node scripts/agents-setup.mjs" to package.json, and copy this file to scripts/).
//
// Restores missing skills from skills-lock.json into .agents/skills (read there by Codex and Antigravity) and
// links them into .claude/skills for Claude Code. Write skills-lock.json with `npx skills@1.12.1 add <repo> … -p`
// in the project. Use Node 22.20 or newer and pin the same CLI version below.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Skills Claude Code already gets from one of its plugins: linking them too would list each twice.
// Name them here, for example new Set(["svelte-code-writer"]).
const FROM_CLAUDE_PLUGIN = new Set([]);

const root = fs.realpathSync.native(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
const lockFile = path.join(root, "skills-lock.json");
if (!fs.existsSync(lockFile)) {
  console.log("No skills-lock.json, so there are no skills to restore.");
  process.exit();
}
const lock = JSON.parse(fs.readFileSync(lockFile, "utf8"));
const names = Object.keys(lock.skills);
const shared = path.join(root, ".agents/skills");
const claude = path.join(root, ".claude/skills");

for (const name of names) {
  if (!name || /[<>:"/\\|?*\x00-\x1f]|[. ]$/.test(name) ||
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(name)) {
    throw new Error("Expected a single directory name for each skill in skills-lock.json.");
  }
}
checkDestinations();

const missing = names.filter((name) => !hasSkill(path.join(shared, name)));
if ((lock.version ?? 1) < 2) {
  // A lock written by skills 1.7 or older, from which 1.12.1 cannot restore a missing git skill under --frozen-lockfile. Nothing is installed here:
  // a restore with either CLI can rewrite the lock. Moving it to version 2 is a change of its own, made and reviewed
  // on purpose (the pitcrew skill's toolbox.md, "Moving a project's skills to 1.12.1").
  console.log("skills-lock.json is version 1 (skills 1.7): move it to version 2 as a change of its own.");
  if (missing.length) console.log("Skills missing from .agents/skills wait for that move.");
} else if (missing.length) {
  // A frozen restore normally reuses matching copies but can replace modified ones.
  // Restore only missing skills in scratch space to preserve local edits.
  const GIT = new Set(["github", "gitlab", "git"]);
  const partial = missing.filter((name) => fs.existsSync(path.join(shared, name)));
  const other = missing.filter((name) => !partial.includes(name) && !GIT.has(lock.skills[name].sourceType));
  const fetch = missing.filter((name) => !partial.includes(name) && !other.includes(name));
  for (const name of partial) {
    console.error(`.agents/skills/${name} is there without a SKILL.md that holds text: left as it is. Look at it, then move it away to restore it.`);
    process.exitCode = 1;
  }
  if (other.length) {
    // A local path or a package resolves from the project, not from a scratch folder.
    console.error(`Not from a git source: ${other.join(", ")}. Preserve local edits first. Running npx skills@1.12.1 install --frozen-lockfile -a codex can replace modified copies.`);
    process.exitCode = 1;
  }
  if (fetch.length) {
    // One skill gone upstream fails the command and can leave others half written. Copy nothing from a failed
    // run: try each skill alone, so the rest are still restored. What stays missing is named below.
    if (!restore(fetch) && fetch.length > 1) fetch.forEach((name) => restore([name]));
  }
}

fs.mkdirSync(claude, { recursive: true });
let linked = 0;
const lost = [];
for (const name of names) {
  const from = path.join(shared, name);
  const to = path.join(claude, name);
  if (!hasSkill(from)) {
    lost.push(name);
    continue;
  }
  const stat = fs.lstatSync(to, { throwIfNoEntry: false });
  if (stat?.isSymbolicLink() && (FROM_CLAUDE_PLUGIN.has(name) || !fs.existsSync(to) ||
      path.relative(from, fs.realpathSync.native(to)))) {
    console.error(`.claude/skills/${name} has a conflicting link. Left it in place for review.`);
    process.exitCode = 1;
    continue;
  }
  if (FROM_CLAUDE_PLUGIN.has(name)) continue;
  if (stat) {
    // A copy of its own is the project's choice. Anything else in the way leaves Claude Code without the skill.
    if (!hasSkill(to)) {
      console.error(`.claude/skills/${name} is there without a SKILL.md, so it was not linked. Look at it, then move it away.`);
      process.exitCode = 1;
    }
    continue;
  }
  fs.symlinkSync(from, to, "junction");
  linked++;
}
// Links made here for a skill the lock no longer names. A project's own skills have no link or a relative one.
const dropped = fs.readdirSync(claude, { withFileTypes: true }).filter((e) => e.isSymbolicLink() && !names.includes(e.name) &&
    !path.relative(path.join(shared, e.name), fs.readlinkSync(path.join(claude, e.name)))).map((e) => e.name);
if (dropped.length) console.log(`Linked into .claude/skills but not in skills-lock.json: ${dropped.join(", ")}. Check whether the lock dropped it before removing anything.`);
console.log(`${names.length - lost.length} of ${names.length} skills in .agents/skills (${names.length - missing.length} already there, not compared with the lock); ${linked} newly linked into .claude/skills.`);
if (lost.length) {
  const why = (lock.version ?? 1) < 2
    ? "The lock is version 1: move it first."
    : "See the lines above; for one from a git source, is the network up and its repository still there?";
  console.error(`Not restored: ${lost.join(", ")}. ${why}`);
  process.exitCode = 1;
}

// A folder named SKILL.md or an empty file does not count: no agent can read it.
function hasSkill(dir) {
  const stat = fs.statSync(path.join(dir, "SKILL.md"), { throwIfNoEntry: false });
  return Boolean(stat?.isFile() && stat.size);
}

function restore(group) {
  // In the project, not the temp folder others can write to. Its own package.json stops npx from running
  // a `skills` program out of a node_modules above it.
  const scratch = fs.mkdtempSync(path.join(root, ".agents-setup-"));
  try {
    const part = { ...lock, skills: Object.fromEntries(group.map((name) => [name, lock.skills[name]])) };
    fs.writeFileSync(path.join(scratch, "package.json"), '{ "private": true }');
    fs.writeFileSync(path.join(scratch, "skills-lock.json"), JSON.stringify(part, null, 2));
    try {
      execSync("npx --yes skills@1.12.1 install --frozen-lockfile -a codex", { cwd: scratch, stdio: "inherit" });
    } catch {
      return false;
    }
    checkDestinations();
    fs.mkdirSync(shared, { recursive: true });
    for (const name of group) {
      const from = path.join(scratch, ".agents/skills", name);
      if (hasSkill(from)) {
        // Moved into place only once whole: a half copy would count as restored on the next run.
        const ready = path.join(scratch, `ready-${name}`);
        fs.cpSync(from, ready, { recursive: true, dereference: true });
        fs.renameSync(ready, path.join(shared, name));
      }
    }
    return true;
  } finally {
    try {
      fs.rmSync(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      // On Windows a program the installer left running can hold the folder.
      console.error(`Could not remove ${path.basename(scratch)}. Delete it once nothing uses it.`);
    }
  }
}

// Check both trees before fetching and again before copying, even if only a parent exists.
function checkDestinations() {
  for (const tree of [shared, claude]) {
    checkDirectory(path.dirname(tree));
    checkDirectory(tree);
  }
  for (const name of names) checkDirectory(path.join(shared, name));
}

function checkDirectory(dir) {
  const stat = fs.lstatSync(dir, { throwIfNoEntry: false });
  if (stat && (!stat.isDirectory() || path.relative(dir, fs.realpathSync.native(dir)))) {
    throw new Error(`Expected a local directory at ${path.relative(root, dir)}. Check for shared folders or links.`);
  }
}
