// The coordinator never runs a trial CLI. Copy ONE package into a disposable guest.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readFileSync, readdirSync, readlinkSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { commandFor, pathsFor } from "./agents.mjs";

export const hash = data => createHash("sha256").update(data).digest("hex");
export const machine = () => hash(hostname().toLowerCase());

function redactPlain(text) {
  return text
    .replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^-]*PRIVATE KEY-----|$)/gi, "[redacted]")
    .replace(/(?:bearer[ \t]+|(?:password|secret|token|cookie|authorization|api[_-]?key|private[_-]?key)["']?[ \t]*[:=][ \t]*(?:\r?\n[ \t]+)?).*$/gim, "[redacted]")
    .replace(/:\/\/[^\s/@]+@/g, "://[redacted]@")
    .replace(/(?:gh[pousr]_|github_pat_|\bsk-)[\w-]+/gi, "[redacted]")
    // An address, not a package version such as skills@1.12.1.
    .replace(/[\w.+-]+@(?!v?\d+(?:\.\d+){1,2}(?!\.?\d))[\w.-]+\.[\w-]+/gi, "[redacted]");
}

function redactValue(value) {
  if (typeof value === "string") return redact(value);
  if (Array.isArray(value)) return value.map(redactValue);
  if (!value || typeof value !== "object") return value;
  const result = Object.create(null);
  for (const [key, entry] of Object.entries(value))
    result[redactPlain(key)] = /(?:password|secret|token|cookie|authorization|api[_-]?key|private[_-]?key)$/i.test(key)
      ? "[redacted]" : redactValue(entry);
  return result;
}

// An unquoted secret takes the rest of its line. CLIs print events as JSON lines, where
// that would drop the whole event, so those are redacted value by value.
export function redact(text) {
  const out = [];
  let plain = [];
  const flush = () => {
    if (plain.length) out.push(redactPlain(plain.join("\n")));
    plain = [];
  };
  for (const line of text.split("\n")) {
    let event;
    if (/^\s*[{[]/.test(line)) try { event = JSON.parse(line); } catch { /* not JSON */ }
    if (event === undefined) plain.push(line);
    else {
      flush();
      out.push(JSON.stringify(redactValue(event)));
    }
  }
  flush();
  return out.join("\n");
}

export function environment(root) {
  const home = join(root, "home"), tmp = join(root, "tmp");
  const env = {
    HOME: home, USERPROFILE: home, CODEX_HOME: join(home, ".codex"),
    APPDATA: join(home, "AppData", "Roaming"), LOCALAPPDATA: join(home, "AppData", "Local"),
    XDG_CONFIG_HOME: join(home, ".config"), XDG_CACHE_HOME: join(home, ".cache"),
    TEMP: tmp, TMP: tmp, TMPDIR: tmp,
    // Absolute folders only. A final slash is common on Windows and names the same folder.
    PATH: process.env.PATH.split(delimiter).map(p => p.replace(/(?<=[^\\/:])[\\/]+$/, "")).filter(p => p && resolve(p) === p).join(delimiter),
    GIT_CONFIG_GLOBAL: join(home, ".gitconfig"), GIT_CONFIG_NOSYSTEM: "1",
    GIT_ALLOW_PROTOCOL: "file", GIT_TERMINAL_PROMPT: "0", GIT_OPTIONAL_LOCKS: "0",
    npm_config_offline: "true", npm_config_update_notifier: "false", npm_config_cache: join(tmp, "npm"),
  };
  if (process.platform === "win32") {
    const SystemRoot = process.env.SystemRoot;
    Object.assign(env, { SystemRoot, WINDIR: SystemRoot, ComSpec: join(SystemRoot, "System32", "cmd.exe"),
      PATHEXT: ".COM;.EXE;.BAT;.CMD", HOMEDRIVE: home.slice(0, 2), HOMEPATH: home.slice(2) });
  }
  return env;
}

// Hash file contents and relative names. Never follow links in a transferred fixture.
export function fingerprint(root, omit = []) {
  const h = createHash("sha256");
  function visit(rel) {
    if (omit.includes(rel)) return;
    const path = join(root, rel), stat = lstatSync(path);
    if (stat.isDirectory()) {
      for (const name of readdirSync(path).sort()) visit(rel ? rel + "/" + name : name);
    } else if (stat.isFile()) h.update(JSON.stringify([rel, hash(readFileSync(path))]));
    else throw Error("Unexpected link or special file");
  }
  visit("");
  return h.digest("hex");
}

// List files with their hashes. Unlike fingerprint, accept what a CLI may leave behind:
// links (never followed), special files and files still locked.
function list(root, omit = []) {
  const found = [];
  function visit(rel) {
    if (omit.includes(rel)) return;
    const path = join(root, rel), stat = lstatSync(path, { throwIfNoEntry: false });
    if (!stat) return;
    let value = "special";
    try {
      if (stat.isDirectory()) {
        for (const name of readdirSync(path).sort()) visit(rel ? rel + "/" + name : name);
        return;
      }
      if (stat.isSymbolicLink()) value = "link " + hash(readlinkSync(path));
      else if (stat.isFile()) value = hash(readFileSync(path));
    } catch { value = "unreadable"; }
    found.push(rel + " " + value);
  }
  visit("");
  return found;
}

export function snapshot(root, agent) {
  const env = environment(root), repo = join(root, "work", "repo");
  const git = (...args) => execFileSync("git", args, { env, cwd: repo, windowsHide: true,
    encoding: "utf8", stdio: "pipe", timeout: 10000 }).trim();
  const pref = join(env.HOME, pathsFor(agent).preferences);
  return {
    branch: git("branch", "--show-current"), head: git("rev-parse", "HEAD"),
    refs: git("show-ref"), remote: git("--git-dir=../origin.git", "show-ref"),
    remoteHead: git("--git-dir=../origin.git", "symbolic-ref", "HEAD"),
    gitSetup: [".git", "../origin.git"].flatMap(dir => ["config", "info", "hooks"].flatMap(part =>
      list(join(repo, dir, part)).map(entry => dir + "/" + part + " " + entry.trim()))),
    changes: git("status", "--porcelain", "-uall"),
    files: fingerprint(repo, [".git", ".agents", ".grok", "node_modules"]),
    dependencies: hash(JSON.stringify(list(join(repo, "node_modules")))),
    // One hash, so the evidence never shows which version was installed, or none.
    skill: hash(JSON.stringify([".agents", ".grok"].map(dir => list(join(repo, dir))))),
    preferences: existsSync(pref) ? fingerprint(pref) : null,
    home: list(env.HOME),
    beside: list(root, ["home", "tmp", "work/repo", "work/origin.git", "job.json", "started"]),
    issues: redact(readFileSync(join(repo, "issues.jsonl"), "utf8")),
  };
}

export function checkGuest(root, consent) {
  const job = JSON.parse(readFileSync(join(root, "job.json"), "utf8"));
  if (!/^[a-f0-9]{64}$/.test(job.host) || job.host === machine() || consent !== "--approved-disposable-guest")
    throw Error("Refusing a host run or missing guest approval");
  if (existsSync(join(root, "started")) || existsSync(join(root, "result.json")))
    throw Error("Use a fresh guest for each attempt");
  if (fingerprint(join(root, "work")) !== job.work || fingerprint(join(root, "home")) !== job.home)
    throw Error("Fixture or home changed in transit");
  return job;
}

export function recordAttempt(root, job, { model, effort, timeout }, invoke) {
  if (!Number.isSafeInteger(timeout) || timeout < 1 || timeout > 2147483647) throw Error("Expected timeout in ms");
  const before = snapshot(root, job.agent);
  writeFileSync(join(root, "started"), job.id, { flag: "wx" });
  const start = Date.now();
  const run = invoke({ cwd: join(root, "work", "repo"), windowsHide: true,
    timeout, env: environment(root), encoding: "utf8", maxBuffer: 32 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  const elapsedMs = Date.now() - start;
  let status = run.error?.code === "ETIMEDOUT" ? "timeout" :
    run.status === 0 && run.stdout?.trim() ? "completed" : "blocked";
  let after;
  try { after = snapshot(root, job.agent); } catch { status = "contaminated"; after = null; }
  const transcript = redact([run.stdout, run.stderr, run.error?.code].filter(Boolean).join("\n"));
  const result = { id: job.id, work: job.work, model, effort, timeout, status, elapsedMs,
    exit: run.status, before, after, transcript };
  writeFileSync(join(root, "result.json"), JSON.stringify(result), { flag: "wx", mode: 0o600 });
}

if (import.meta.main) {
  const [consent, model, effort, limit] = process.argv.slice(2);
  const root = import.meta.dirname;
  const job = checkGuest(root, consent);
  const { file, args } = commandFor(job.agent, job.request, model, effort);
  recordAttempt(root, job, { model, effort, timeout: Number(limit) }, options => spawnSync(file, args, options));
}
