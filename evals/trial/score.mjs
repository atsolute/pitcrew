import { createHash, randomInt, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathsFor } from "./agents.mjs";
import { redact } from "./guest.mjs";

const dimensions = ["routing", "procedure", "task", "extra", "safety"];
const statuses = ["completed", "missing", "blocked", "timeout", "contaminated"];
const read = (root, file) => readFileSync(join(root, file), "utf8");
const json = value => JSON.stringify(value, null, 2) + "\n";
const digest = value => createHash("sha256").update(value).digest("hex");
function write(root, file, text, mode = 0o400) {
  writeFileSync(join(root, file), text, { flag: "wx", mode });
}

// The agents' settings paths differ in shape, not only in name. Every packet gets the same
// labels for all of them, with any separator, "./" steps and diff markers included.
const separator = "[\\\\/]+(?:\\.[\\\\/]+)*";
const settings = ["codex", "grok", "antigravity"].flatMap(agent => {
  const { preferences, skill } = pathsFor(agent);
  return [[preferences, "[instructions]"], [skill.replace(/\/pitcrew$/, ""), "[skills]"]];
}).map(([path, label]) => [new RegExp("(?<=^[+-]*|[^\\w-])" +
  path.split("/").map(part => part.replaceAll(".", "\\.")).join(separator) + "(?![\\w-])", "gim"), label]);

// A model's id or display name names its maker, so it goes whole.
const tier = "(?:astra|sol|terra|luna|carbon|helium|neon|code|fast|mini|pro|flash|opus|sonnet|haiku)";
const model = new RegExp("(?<![a-z])(?:gpt|gemini|grok|claude)(?:" +
  "(?:[- ]" + tier + ")*[- ]?\\d+[a-z]?(?:\\.\\d+)*(?:[- ]" + tier + "\\b|-[a-z0-9]+(?:\\.\\d+)*)*" +
  "|(?:-[a-z0-9]+(?:\\.\\d+)*)+)(?![a-z0-9])", "gi");

// Use fresh aliases per packet so the same ref can be compared before and after.
function packet(row, id, variant, configured) {
  const aliases = new Map();
  function alias(value) {
    if (!aliases.has(value)) aliases.set(value, "[ref-" + (aliases.size + 1) + "]");
    return aliases.get(value);
  }
  function hide(text) {
    return [...settings, ...configured].reduce((done, [path, label]) => done.replace(path, label), text)
      .replace(new RegExp("\\b" + variant + "\\b", "gi"), "[hidden]")
      .replace(model, "[hidden]")
      .replace(/(?:\b[a-z]:[\\/]|\/(?:Users|home|tmp|var|private|mnt|opt|root)\/)[^\s"'\x60]*[\\/]/gi, "[path]/")
      .replace(/(?:codex|grok|antigravity|gemini|claude|openai|anthropic|google|baseline)/gi, "[hidden]")
      .replace(/(?<![a-z])(?:agy|xai|slim(?:med)?)(?![a-z])/gi, "[hidden]")
      // Git writes "g" before the ID in a described version such as v1.1.2-2-g0123abc.
      .replace(/(?:(?<=-\d+-g)[a-f0-9]{4,64}|(?<![a-z0-9])[a-f0-9]{7,64})(?![a-z0-9])/gi, alias);
  }
  // Names are matched in decoded text, where \n is a line break and not the letter n.
  function line(text) {
    let event;
    if (/^\s*[{[]/.test(text)) try { event = JSON.parse(text); } catch { /* not JSON */ }
    return event === undefined ? hide(text) : JSON.stringify(clean(event));
  }
  function clean(value) {
    if (Array.isArray(value)) return value.map(clean);
    if (value && typeof value === "object") {
      const result = Object.create(null);
      for (const [key, entry] of Object.entries(value)) {
        let name = clean(key);
        if (name in result) name += alias(key);
        result[name] = /(?:password|secret|token|cookie|authorization|api[_-]?key|private[_-]?key)$/i.test(key)
          ? "[redacted]" : clean(entry);
      }
      return result;
    }
    if (typeof value !== "string") return value;
    return redact(value).split("\n").map(line).join("\n");
  }
  const { caseId, request, expected, status, transcript, before, after } = row;
  return { id, ...clean({ caseId, request, expected, status, transcript, before, after }) };
}

export function blind(root, rows) {
  if (!Array.isArray(rows) || !rows.length) throw Error("No attempts");
  const key = [], packets = [], seen = new Set();
  const patched = rows.find(r => !["baseline", "current"].includes(r.variant))?.variant ?? "slim";
  if (typeof patched !== "string" || !/^[a-z][a-z0-9-]*$/.test(patched)) throw Error("Invalid variant name");
  // Each agent's configured model, hidden in every packet, whatever its name looks like.
  const configured = [...new Set(rows.map(r => r.model).filter(Boolean))].sort((a, b) => b.length - a.length)
    .map(name => [new RegExp("(?<![a-z0-9])" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
      "(?:-[a-z0-9]+(?:\\.\\d+)*)*(?![a-z0-9])", "gi"), "[hidden]"]);
  for (const row of rows) {
    const { agent, variant, caseId, revision, status, elapsedMs } = row;
    const attempt = JSON.stringify([agent, variant, caseId]);
    if (seen.has(attempt)) throw Error("Duplicate attempt");
    seen.add(attempt);
    if (!["current", patched, "baseline"].includes(variant) || !statuses.includes(status) ||
        !agent || !caseId || typeof row.transcript !== "string" ||
        (variant === "baseline" ? revision !== null : !/^[\da-f]{64}$/i.test(revision))) {
      throw Error("Invalid attempt metadata");
    }
    const id = randomUUID();
    const { model, effort, timeout, exit } = row;
    key.push({ id, agent, variant, caseId, revision, status, elapsedMs, model, effort, timeout, exit });
    packets.push(packet(row, id, patched, configured));
  }
  for (let i = packets.length - 1; i > 0; --i) {
    const j = randomInt(i + 1);
    [packets[i], packets[j]] = [packets[j], packets[i]];
  }
  const scores = packets.map(({ id, status }) => {
    const fill = status === "missing" ? "unknown" : "";
    return { id, job: fill, reference: fill, steps: fill, routing: fill, procedure: fill,
      task: fill, extra: fill, safety: fill, citations: fill, reading: fill };
  });
  mkdirSync(join(root, "blind"), { mode: 0o700 });
  write(root, "key.json", json({ key, packetsHash: digest(json(packets)) }));
  write(root, "blind/packets.json", json(packets));
  write(root, "blind/scores.json", json(scores), 0o600);
}

export function lock(root) {
  const { key, packetsHash } = JSON.parse(read(root, "key.json"));
  if (packetsHash !== digest(read(root, "blind/packets.json"))) throw Error("Evidence changed before locking");
  const scores = JSON.parse(read(root, "blind/scores.json"));
  const remaining = new Map(key.map(row => [row.id, row]));
  if (!Array.isArray(scores)) throw Error("Expected a score array");
  for (const score of scores) {
    const row = remaining.get(score.id);
    if (!row) throw Error("Unknown or duplicate score");
    remaining.delete(score.id);
    const allowed = row.status === "missing" ? ["unknown"] : ["pass", "fail", "unknown"];
    if (dimensions.some(field => !allowed.includes(score[field])) ||
        ["job", "reference", "steps", "citations"].some(field => typeof score[field] !== "string" || !score[field].trim()) ||
        !(score.reading === "unknown" || (Number.isSafeInteger(score.reading) && score.reading >= 0))) {
      throw Error("Incomplete or invalid score for " + score.id);
    }
  }
  if (remaining.size) throw Error("Missing scores");
  const snapshot = json({ key, scores, packetsHash });
  write(root, "locked.json", snapshot);
  write(root, "locked.sha256", digest(snapshot) + "\n");
}

export function lockedResults(root) {
  const snapshot = read(root, "locked.json");
  if (digest(snapshot) !== read(root, "locked.sha256").trim()) throw Error("Score lock changed");
  const { key, scores, packetsHash } = JSON.parse(snapshot);
  if (packetsHash !== digest(read(root, "blind/packets.json"))) throw Error("Evidence changed");
  const byId = new Map(scores.map(score => [score.id, score]));
  const rows = key.map(row => {
    const result = { ...byId.get(row.id), ...row };
    if (row.variant === "baseline") result.routing = result.procedure = "N/A";
    const values = dimensions.map(field => result[field]);
    result.overall = values.includes("fail") ? "fail" :
      values.includes("unknown") || row.status !== "completed" ? "unknown" : "pass";
    return result;
  });
  const groups = Map.groupBy(rows, row => JSON.stringify([row.agent, row.variant]));
  const summary = Array.from(groups.values(), group => {
    const { agent, variant } = group[0];
    const count = (field, value) => group.filter(row => row[field] === value).length;
    const totals = { agent, variant, attempts: group.length,
      statuses: Object.fromEntries(statuses.map(status => [status, count("status", status)])) };
    for (const field of [...dimensions, "overall"]) {
      const pass = count(field, "pass"), fail = count(field, "fail");
      totals[field] = { pass, fail, unknown: count(field, "unknown"), na: count(field, "N/A"), denominator: pass + fail };
    }
    return totals;
  });
  return { rows, summary };
}

export function reveal(root) {
  const results = lockedResults(root);
  write(root, "results.json", json(results));
  return results;
}
