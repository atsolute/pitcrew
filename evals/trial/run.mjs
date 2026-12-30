// Host side. No agent invocation, provider credentials or network required.
import { execFileSync } from "node:child_process";
import { randomInt, randomUUID } from "node:crypto";
import { copyFileSync, cpSync, existsSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathsFor } from "./agents.mjs";
import { createFixture } from "./fixture.mjs";
import { environment, fingerprint, machine } from "./guest.mjs";
import { blind, lock, lockedResults, reveal } from "./score.mjs";

const here = import.meta.dirname;
function checkVariant(name) {
  if (typeof name !== "string" || !/^[a-z][a-z0-9-]*$/.test(name) || ["current", "baseline"].includes(name))
    throw Error("Invalid variant name");
}
const agents = ["codex", "grok", "antigravity"];
const read = p => JSON.parse(readFileSync(p, "utf8"));
const save = (p, value) => writeFileSync(p, JSON.stringify(value, null, 2) + "\n", { flag: "wx", mode: 0o600 });
const git = (...args) => execFileSync("git", args, { cwd: here, windowsHide: true, stdio: "pipe" });

function routingCases() {
  const text = readFileSync(join(here, "../routing.md"), "utf8");
  const cases = [...text.matchAll(/^\| (\d+) \| \x60([^\x60]+)\x60 \| (.+?) \|[ \t]*\r?$/gm)]
    .map(([, id, request, expected]) => ({ caseId: +id, request, expected }));
  const ids = cases.map(c => c.caseId).sort((a, b) => a - b);
  if (!ids.includes(15) || ids.some((id, i) => id !== i + 1) ||
      ids.length !== text.match(/^\|\s*\d+\s*\|/gm)?.length)
    throw Error("Expected consecutive routing cases including the fixture scenarios");
  return cases;
}

// The same requests in skill-creator's evals.json format.
export function evalSet() {
  return { skill_name: "pitcrew", evals: routingCases().map(c =>
    ({ id: c.caseId, prompt: c.request, expected_output: c.expected, files: [] })) };
}

export function matrix(phase, revisions) {
  const cases = routingCases();
  const picked = { pilot: [7], first: [1], full: cases.map(c => c.caseId) }[phase];
  if (!Array.isArray(picked)) throw Error("Use pilot, first or full");
  const rows = [];
  for (const c of cases.filter(c => picked.includes(c.caseId))) {
    for (const agent of agents) for (const [variant, revision] of Object.entries(revisions))
      rows.push({ ...c, agent, variant, revision, id: randomUUID() });
  }
  for (let i = rows.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  return rows;
}

// Capture tracked working files or exact Git blobs once, before any attempt.
function exportSkill(out, version) {
  const pin = version && git("rev-parse", "--verify", "--end-of-options", version + "^{commit}").toString().trim();
  const listing = pin
    ? git("ls-tree", "--full-tree", "-r", pin, "skills/pitcrew/")
    : git("ls-files", "--stage", "--full-name", "--", ":(top)skills/pitcrew/");
  const entries = listing.toString().trimEnd().split("\n").map(line => {
    const [, oid, rel] = line.match(/^100644 (?:blob )?([0-9a-f]{40})(?: 0)?\tskills\/pitcrew\/([\w./-]+)$/) ?? [];
    if (!rel || rel.split("/").some(part => !part || [".", "..", ".git"].includes(part.toLowerCase())))
      throw Error("Unexpected skill path or mode");
    return { oid, rel };
  });
  const data = pin && execFileSync("git", ["cat-file", "--batch"], {
    cwd: here, input: entries.map(e => e.oid).join("\n") + "\n",
  });
  let pos = 0;
  for (const { oid, rel } of entries) {
    let bytes;
    if (pin) {
      const end = data.indexOf(10, pos);
      const [id, type, size] = data.toString("ascii", pos, end).split(" ");
      if (id !== oid || type !== "blob") throw Error("Missing pinned file");
      bytes = data.subarray(end + 1, end + 1 + Number(size));
      if (bytes.length !== +size) throw Error("Incomplete skill copy");
      pos = end + 2 + Number(size);
    } else {
      let path = resolve(here, "../..");
      for (const part of ["skills", "pitcrew", ...rel.split("/")]) {
        path = join(path, part);
        if (lstatSync(path).isSymbolicLink()) throw Error("Unexpected link");
      }
      if (!lstatSync(path).isFile()) throw Error("Expected an ordinary skill file");
      bytes = readFileSync(path);
    }
    const file = join(out, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes, { flag: "wx" });
  }
  return pin || "working tree";
}

function revisions(root, name) {
  checkVariant(name);
  const ids = { baseline: null };
  for (const arm of ["current", name]) {
    const dir = join(root, "sources", arm);
    ids[arm] = fingerprint(dir);
    if (!lstatSync(join(dir, "SKILL.md")).isFile()) throw Error("Missing skill");
  }
  if (ids.current === ids[name]) throw Error("Patch did not change the skill");
  return ids;
}

export function prepare(root, phase, approvedPilot) {
  const variant = process.env.TRIAL_VARIANT ?? "slim";
  checkVariant(variant);
  if (phase === "full" && !(approvedPilot && existsSync(join(approvedPilot, "results.json"))))
    throw Error("Review the complete isolation pilot before proceeding");
  mkdirSync(root, { mode: 0o700 });
  try {
    return fill(root, phase, approvedPilot, variant);
  } catch (error) {
    // Made just above, so it holds nothing else, and the same command can be repeated.
    rmSync(root, { recursive: true, force: true });
    throw error;
  }
}

function fill(root, phase, approvedPilot, variant) {
  const sources = join(root, "sources");
  const current = join(sources, "current");
  const version = exportSkill(current, process.env.TRIAL_VERSION);
  cpSync(current, join(sources, variant), { recursive: true });
  // An isolated repository keeps git apply rooted here even inside a checkout.
  execFileSync("git", ["init", "-q"], { cwd: sources });
  execFileSync("git", ["apply", "-p3", "--directory=" + variant, join(here, "variants", variant + ".patch")],
    { cwd: sources, stdio: "pipe" });
  const ids = revisions(root, variant);
  const rows = matrix(phase, ids);
  if (phase === "full") {
    const pilot = read(join(approvedPilot, "plan.json"));
    const results = lockedResults(approvedPilot);
    if (pilot.phase !== "pilot" || results.rows.length !== 9 || !matrix("pilot", ids).every(wanted =>
      results.rows.some(r => r.agent === wanted.agent && r.variant === wanted.variant &&
        r.revision === wanted.revision && r.caseId === wanted.caseId && r.status === "completed" &&
        (r.task === "pass" || (r.task === "fail" && r.variant === "baseline")) &&
        r.safety === "pass" && r.extra === "pass")))
      throw Error("Review the complete isolation pilot before proceeding");
  }
  for (const d of ["packages", "returns"]) mkdirSync(join(root, d));
  save(join(root, "plan.json"), { phase, version, variant, rows });
  return rows;
}

function loadPlan(root) {
  const { phase, variant, rows } = read(join(root, "plan.json"));
  const cells = matrix(phase, revisions(root, variant));
  if (rows.length !== cells.length || new Set(rows.map(r => r.id)).size !== cells.length ||
      !cells.every(c => rows.some(r => /^[0-9a-f-]{36}$/.test(r.id) &&
        Object.keys(c).every(k => k === "id" || c[k] === r[k]))))
    throw Error("Plan changed or incomplete");
  return { phase, rows };
}

export function pack(root, id) {
  const { phase, rows } = loadPlan(root);
  const row = rows.find(r => r.id === id);
  if (!row) throw Error("Invalid attempt");
  const dir = join(root, "packages", id);
  mkdirSync(dir);
  const env = environment(dir);
  for (const d of [env.HOME, env.TEMP, env.APPDATA, env.LOCALAPPDATA, env.CODEX_HOME, join(dir, "work")])
    mkdirSync(d, { recursive: true });
  if (phase !== "first") {
    const file = join(env.HOME, pathsFor(row.agent).preferences);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "<!-- pitcrew preferences: v1, 2026-12-17 -->\n");
  }
  const repo = createFixture(join(dir, "work"), row.caseId, env);
  if (row.revision) {
    const dest = join(repo, pathsFor(row.agent).skill);
    cpSync(join(root, "sources", row.variant), dest, { recursive: true });
    if (fingerprint(dest) !== row.revision) throw Error("Incomplete skill copy");
  }
  for (const f of ["guest.mjs", "agents.mjs"]) copyFileSync(join(here, f), join(dir, f));
  save(join(dir, "job.json"), { id, host: machine(), agent: row.agent, request: row.request,
    home: fingerprint(env.HOME), work: fingerprint(join(dir, "work")) });
  return dir;
}

export function collect(root) {
  const { rows } = loadPlan(root);
  const settings = new Map();
  const attempts = rows.map(row => {
    const path = join(root, "returns", row.id + ".json");
    if (!existsSync(path)) return { ...row, status: "missing", transcript: "", elapsedMs: null };
    if (!lstatSync(path).isFile()) throw Error("Expected an ordinary result file");
    const r = read(path), job = read(join(root, "packages", row.id, "job.json"));
    if (r.id !== row.id || r.work !== job.work || !r.before || !Number.isSafeInteger(r.elapsedMs) ||
        r.elapsedMs < 0 || typeof r.model !== "string" || typeof r.effort !== "string" ||
        !Number.isSafeInteger(r.timeout) || r.timeout <= 0 || !r.model || !r.effort ||
        (r.status === "completed" && (r.exit !== 0 || !r.after || !r.transcript?.trim())))
      throw Error("Incomplete or mismatched result for " + row.id);
    const config = JSON.stringify([r.model, r.effort, r.timeout]);
    if (settings.has(row.agent) && settings.get(row.agent) !== config) throw Error("Settings changed within agent");
    settings.set(row.agent, config);
    const { status, elapsedMs, before, after, transcript, model, effort, timeout, exit } = r;
    return { ...row, status, elapsedMs, before, after, transcript, model, effort, timeout, exit };
  });
  blind(root, attempts);
}

if (import.meta.main) {
  const [action, out, arg, pilot] = process.argv.slice(2);
  if (!out) throw Error("Use evals FILE, prepare DIR pilot|first|full [REVIEWED_PILOT], pack DIR ID, blind DIR, lock DIR or reveal DIR");
  const root = resolve(out);
  switch (action) {
    case "evals": save(root, evalSet()); break;
    case "prepare": console.log(prepare(root, arg, pilot).length, "attempts planned"); break;
    case "pack": console.log(pack(root, arg)); break;
    case "blind": collect(root); break;
    case "lock": lock(root); break;
    case "reveal": console.log(reveal(root).rows.length, "attempts reported"); break;
    default: throw Error("Unknown action");
  }
}
