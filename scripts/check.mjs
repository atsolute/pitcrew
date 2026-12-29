// The repository's quick check: run with `node scripts/check.mjs` from the root.
// Script syntax; every JSON file parses; every relative Markdown link resolves to a tracked
// file or folder and, for a `#heading`, to a heading in that file; each skill's frontmatter
// (name and description) is well formed and every file in its `references/` is linked from
// its SKILL.md; the README's file list under `skills/` matches the tracked files both ways;
// each CLAUDE.md's `@` imports resolve; and the Claude Code settings keep attribution off.
//
// It reads only files git tracks (`git add` a new file first), and never through a symbolic
// link or junction (a tracked path reached through one is reported), so an ignored or
// untracked file, such as `.env` or a scratch note, is never read. It prints file names and
// line numbers, never content; it names untracked Markdown files it skipped (never ignored
// ones), as a note. With --private-names, supply local patterns on standard input. That also
// reads commits on no remote yet and staged text that differs from the working files, and
// prints [private] in place of a match in a file name.
//
// It reads Markdown with regular expressions, not a full parser: a convenience, not proof.
// It covers the forms this repository uses (inline links, reference definitions, ATX
// headings, fenced and inline code). Unusual Markdown may be misread either way: parentheses
// inside a link's path, escaped quotes in a title, setext headings (underlined with === or
// ---), inline code in a heading, a reference link whose definition is missing, and link text
// that the expressions do not recognise as a link.
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const tracked = execFileSync("git", ["ls-files", "-z", "--cached"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const problems = [];

// A tracked path is read only if every folder above it and the path itself are real, not
// links, looked at from the root outwards so nothing is looked up through a link.
const readable = (f) => {
  const parts = f.split("/");
  for (let i = 1; i <= parts.length; i++) {
    let s;
    try {
      s = lstatSync(parts.slice(0, i).join("/"), { throwIfNoEntry: false });
    } catch (error) {
      // Node's own message names the path, which can hold a private name.
      console.error(`check: a tracked path could not be looked at (${error.code}), so nothing was checked`);
      process.exit(1);
    }
    if (!s) {
      problems.push(`${f}: tracked but missing from the working tree`);
      return false;
    }
    if (s.isSymbolicLink()) {
      problems.push(`${f}: tracked but reached through a symbolic link or junction; not read`);
      return false;
    }
  }
  return true;
};
const present = tracked.filter(readable);
const lineOf = (text, index) => text.slice(0, index).split("\n").length;
const patterns = [];
// Paths beside the tracked ones that a message can name, so a private name in them is masked whole.
const masks = new Set();
if (process.argv.includes("--private-names")) {
  const lines = readFileSync(0, "utf8").split(/\r?\n/).map(s => s.trim());
  if (!lines.some(Boolean)) problems.push("Empty private name list");
  for (const [i, line] of lines.entries()) {
    if (!line) continue;
    try {
      const pattern = new RegExp(line, "gim");
      if (pattern.test("")) throw new Error();
      patterns.push(pattern);
    } catch {
      problems.push(`Invalid private name pattern on line ${i + 1}`);
    }
  }
  const scan = (label, raw) => {
    const text = raw.replace(/\r\n/g, "\n");
    const hits = new Set();
    for (const pattern of patterns)
      for (const match of text.matchAll(pattern)) hits.add(lineOf(text, match.index));
    for (const line of [...hits].sort((a, b) => a - b)) problems.push(`${label}:${line}: private name`);
  };
  const scanPath = (label, f) => {
    if (patterns.some(p => f.search(p) !== -1)) problems.push(`${label}: private name`);
  };
  // An uncaught error from execFileSync would print the output it had read, private names included.
  const git = (...args) => {
    try {
      return execFileSync("git", args, { encoding: "utf8", maxBuffer: 2 ** 28, stdio: ["ignore", "pipe", "pipe"] });
    } catch (error) {
      throw new Error(`git ${args[0]} failed (${error.code ?? `exit ${error.status}`}); its output is not shown`);
    }
  };
  const list = (...args) => git(...args).split("\0").filter(Boolean);
  for (const f of present) {
    scanPath(f, f);
    try {
      scan(f, readFileSync(f, "utf8"));
    } catch (error) {
      // Node's own message names the path, which can hold a private name. The checks below would read it again.
      console.error(`check: a tracked file could not be read (${error.code}), so names were not checked`);
      process.exit(1);
    }
  }
  for (const f of list("diff", "--name-only", "--diff-filter=du", "--ignore-submodules", "-z"))
    scan(`staged ${f}`, git("cat-file", "blob", `:0:${f}`));
  // A name added in one commit and removed in the next still reaches the remote.
  const seen = new Set();
  for (const id of git("rev-list", "--branches", "--tags", "HEAD", "--not", "--remotes").split("\n").filter(Boolean)) {
    const commit = `commit ${id.slice(0, 9)}`;
    scan(`${commit} details`, git("show", "-s", "--format=%an <%ae>%n%cn <%ce>", id));
    scan(`${commit} message`, git("show", "-s", "--format=%B", id));
    const changes = list("diff-tree", "--root", "-r", "-z", "--no-commit-id", "--no-renames",
      "--diff-merges=first-parent", "--diff-filter=d", id);
    for (let i = 0; i < changes.length; i += 2) {
      const [, mode, , blob] = changes[i].split(" ");
      const f = changes[i + 1];
      masks.add(f);
      scanPath(`${commit} ${f}`, f);
      if (mode === "160000" || seen.has(blob)) continue;
      seen.add(blob);
      scan(`${commit} ${f}`, git("cat-file", "blob", blob));
    }
  }
}
// Paths are masked whole first, since an anchored pattern no longer matches inside a message.
const masked = (text, paths) => {
  const hide = (s) => patterns.reduce((t, p) => t.replace(p, "[private]"), s);
  // The longest first: a shorter path inside a longer one would break it up.
  for (const f of paths.toSorted((a, b) => b.length - a.length)) if (hide(f) !== f) text = text.replaceAll(f, () => hide(f));
  return hide(text);
};
const files = new Set(present.map((f) => normalize(f)));
const folders = new Set(["."]);
for (const f of files) for (let d = dirname(f); d !== "." && !folders.has(d); d = dirname(d)) folders.add(d);

for (const f of present.filter((f) => /\.(mjs|cjs|js)$/.test(f))) {
  try {
    execFileSync(process.execPath, ["--check", f], { stdio: "pipe" });
  } catch {
    problems.push(`${f}: script does not parse (run \`node --check ${f}\`)`);
  }
}

const manifests = new Map();
for (const f of present.filter((f) => f.endsWith(".json"))) {
  let json;
  try {
    json = JSON.parse(readFileSync(f, "utf8"));
  } catch {
    problems.push(`${f}: not valid JSON`);
    continue;
  }
  manifests.set(f, json);
  // Claude Code settings, this repository's and the one the skill copies: attribution off.
  if (f === ".claude/settings.json" || f.endsWith("/claude-settings.json")) {
    const a = json?.attribution;
    if (a?.commit !== "" || a?.pr !== "" || a?.sessionUrl !== false) {
      problems.push(`${f}: attribution must be {"commit": "", "pr": "", "sessionUrl": false}`);
    }
  }
}

const version = manifests.get(".claude-plugin/plugin.json")?.version;
for (const path of [".claude-plugin/plugin.json", ".codex-plugin/plugin.json"]) {
  const plugin = manifests.get(path);
  if (plugin?.name !== "pitcrew" || typeof version !== "string" || !version || plugin.version !== version)
    problems.push(`${path}: expected pitcrew with the same version in both plugin manifests`);
}
for (const path of [".claude-plugin/marketplace.json", ".agents/plugins/marketplace.json"]) {
  const catalog = manifests.get(path);
  if (catalog?.name !== "pitcrew" || catalog.plugins?.length !== 1 || catalog.plugins[0]?.name !== "pitcrew" ||
      (path.startsWith(".claude") && catalog.plugins[0].version !== version))
    problems.push(`${path}: marketplace does not match the plugin`);
}

// Blank out code, keeping line breaks, so examples are not taken for links or headings.
// Fences: any indent, after any blockquote markers; a backtick fence's info has no backtick;
// closed by a fence of the same character at least as long. Inline code: a run of backticks
// closed by a run of the same length, across line breaks but not across a blank line.
const blank = (s) => s.replace(/[^\n]/g, " ");
const withoutCode = (text) => {
  const lines = text.split("\n");
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const body = lines[i].replace(/^(?: {0,3}>[ \t]?)+/, "");
    if (!fence) {
      const open = /^\s*(`{3,}(?=[^`]*$)|~{3,})/.exec(body);
      if (open) {
        fence = open[1];
        lines[i] = blank(lines[i]);
      }
      continue;
    }
    if (new RegExp(`^\\s*${fence[0] === "`" ? "`" : "~"}{${fence.length},}\\s*$`).test(body)) fence = null;
    lines[i] = blank(lines[i]);
  }
  return lines
    .join("\n")
    .replace(/(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\1(?!`)/g, blank);
};

if (!present.includes("CHANGELOG.md") || !/^## \[Unreleased\][ \t]*$/m.test(withoutCode(readFileSync("CHANGELOG.md", "utf8"))))
  problems.push("CHANGELOG.md: missing ## [Unreleased]");

// GitHub's heading anchors: link text kept and its destination dropped, emphasis marks
// dropped, lower case, punctuation dropped, spaces to hyphens; a repeat gets -1, -2, …
// against every anchor already given.
const slug = (heading) =>
  heading
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(^|[\s(])_+|_+(?=[\s).,:;!?]|$)/g, "$1")
    .trim()
    .toLowerCase()
    .replace(/[`*]/g, "")
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");

const anchorCache = new Map();
const anchors = (file) => {
  if (!anchorCache.has(file)) {
    const set = new Set();
    for (const [, h] of withoutCode(readFileSync(file, "utf8")).matchAll(/^ {0,3}#{1,6}[ \t]+(.+?)[ \t#]*$/gm)) {
      const base = slug(h);
      let id = base;
      for (let n = 1; set.has(id); n++) id = `${base}-${n}`;
      set.add(id);
    }
    anchorCache.set(file, set);
  }
  return anchorCache.get(file);
};

const title = String.raw`(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?`;

for (const f of present.filter((f) => f.endsWith(".md"))) {
  const text = withoutCode(readFileSync(f, "utf8"));
  const links = [
    // [text](<dest> "title") or [text](dest "title"), links and images.
    ...text.matchAll(new RegExp(String.raw`\]\(\s*(?:<([^>\n]*)>|([^\s)]*))${title}\s*\)`, "g")),
    // Reference definitions, [label]: dest "title", alone on their line (not footnotes).
    ...text.matchAll(
      new RegExp(String.raw`^ {0,3}\[(?!\^)[^\]\n]+\]:[ \t]*(?:\n[ \t]*)?(?:<([^>\n]*)>|([^\s<>]+))${title}[ \t]*$`, "gm"),
    ),
  ];
  for (const m of links) {
    const dest = m[1] ?? m[2];
    const at = `${f}:${lineOf(text, m.index)}`;
    if (dest === "") {
      problems.push(`${at}: link with no target`);
      continue;
    }
    if (/^[a-z][a-z0-9+.-]+:/i.test(dest)) continue; // a URL (http:, mailto:, …)
    if (/^[a-z]:[\\/]/i.test(dest) || dest.startsWith("/") || dest.includes("\\")) {
      problems.push(`${at}: link to a path that only works on one machine`);
      continue;
    }
    const hash = dest.indexOf("#");
    const rawPath = hash < 0 ? dest : dest.slice(0, hash);
    const rawFragment = hash < 0 ? "" : dest.slice(hash + 1);
    let path, fragment;
    try {
      path = decodeURIComponent(rawPath);
      fragment = decodeURIComponent(rawFragment).toLowerCase();
    } catch {
      problems.push(`${at}: link with bad percent-encoding`);
      continue;
    }
    const target = path ? normalize(join(dirname(f), path)).replace(/[\\/]$/, "") : normalize(f);
    const isFile = !path.endsWith("/") && files.has(target);
    if (!isFile && !folders.has(target)) {
      problems.push(`${at}: link to a file git does not track`);
      continue;
    }
    if (hash >= 0 && isFile && target.endsWith(".md") && !anchors(target).has(fragment)) {
      problems.push(`${at}: link to a heading that does not exist`);
    }
  }
}

// Paths as git gives them (forward slashes), for the checks below.
const tracks = new Set(present);

// Each CLAUDE.md's imports: a line that is only `@path` must name a tracked file.
for (const f of present.filter((f) => f === "CLAUDE.md" || f.endsWith("/CLAUDE.md"))) {
  const text = withoutCode(readFileSync(f, "utf8"));
  for (const m of text.matchAll(/^[ \t]*@([^\s~/][^\s]*)[ \t]*$/gm)) {
    const target = join(dirname(f), m[1]).replace(/\\/g, "/");
    if (!tracks.has(target)) problems.push(`${f}:${lineOf(text, m.index)}: imports a file git does not track`);
  }
}

// A skill's frontmatter, read as the simple YAML skills use: `key: value` lines, and folded
// (`>`) or literal (`|`) blocks. The Agent Skills limits: a name of 1 to 64 lower-case
// letters, digits and single hyphens, the same as its folder; a description of 1 to 1024
// characters.
const frontmatter = (f) => {
  const text = readFileSync(f, "utf8").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  if (!m) return problems.push(`${f}: no frontmatter between --- lines at the top`) && null;
  const fields = {};
  let key = null;
  let block = null;
  const lines = m[1].split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const at = `${f}:${i + 2}`;
    const kv = /^([A-Za-z0-9_-]+):(?:[ \t]+(.*))?$/.exec(line);
    if (kv) {
      key = kv[1];
      const value = (kv[2] ?? "").trim();
      block = /^[>|][+-]?$/.test(value) ? value[0] : null;
      if (block) fields[key] = "";
      else if (/^(["']).*\1$/.test(value)) fields[key] = value.slice(1, -1);
      else if (/^[[\]{}&*!|>%@`#,?]|: | #/.test(value)) problems.push(`${at}: frontmatter value needs quoting or a block (YAML would misread it)`);
      else fields[key] = value;
      continue;
    }
    if (/^[ \t]+\S/.test(line) && key && (block || fields[key] !== undefined)) {
      fields[key] += (fields[key] ? (block === "|" ? "\n" : " ") : "") + line.trim();
      continue;
    }
    if (line.trim() === "" || /^[ \t]*#/.test(line)) continue;
    problems.push(`${at}: frontmatter line not understood`);
  }
  return fields;
};

for (const skill of present.filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f))) {
  const folder = skill.split("/")[1];
  const fields = frontmatter(skill);
  if (fields) {
    const name = fields.name ?? "";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) problems.push(`${skill}: frontmatter name missing or not 1-64 lower-case letters, digits and single hyphens`);
    else if (name !== folder) problems.push(`${skill}: frontmatter name is not its folder's name, ${folder}`);
    const description = fields.description ?? "";
    if (!description.trim()) problems.push(`${skill}: frontmatter description missing`);
    else if (description.length > 1024) problems.push(`${skill}: frontmatter description longer than 1024 characters (${description.length})`);
  }
  if (folder === "pitcrew" && fields?.metadata !== `version: "${version}"`)
    problems.push(`${skill}: expected the same metadata version as the plugins`);
  // Every reference file is reachable from SKILL.md, so no job loses its route.
  const linkedFrom = new Set(
    [...withoutCode(readFileSync(skill, "utf8")).matchAll(/\]\(\s*<?(references\/[^\s)#>]+)/g)].map((m) => m[1]),
  );
  for (const ref of present.filter((f) => f.startsWith(`skills/${folder}/references/`) && f.endsWith(".md"))) {
    if (!linkedFrom.has(ref.slice(`skills/${folder}/`.length))) problems.push(`${ref}: not linked from ${skill}`);
  }
}

// The README's file list: a fenced block whose first line is `skills/<name>/`, drawn as a
// tree. A folder with no entries under it stands for the files its note names (`a.md, b.md`)
// or, if it names none, for everything in it. Compared with the tracked files both ways.
if (tracks.has("README.md")) {
  const readme = readFileSync("README.md", "utf8").replace(/\r\n/g, "\n");
  for (const [, body] of readme.matchAll(/^ {0,3}(?:`{3,}|~{3,})[^\n]*\n([\s\S]*?)\n {0,3}(?:`{3,}|~{3,})[ \t]*$/gm)) {
    const lines = body.split("\n");
    const root = /^(skills\/[^/\s]+)\/\s*$/.exec(lines[0])?.[1];
    if (!root) continue;
    const listed = new Set();
    const folders = new Map(); // folder -> { note, children }
    const stack = [root];
    for (const line of lines.slice(1)) {
      const m = /^((?:│ {3}| {4})*)[├└]── (\S+)(?:\s+(.*))?$/.exec(line);
      if (!m) continue;
      const depth = m[1].length / 4;
      stack.length = depth + 1;
      const parent = stack[depth];
      if (folders.has(parent)) folders.get(parent).children++;
      const path = `${parent}/${m[2].replace(/\/$/, "")}`;
      if (m[2].endsWith("/")) {
        folders.set(path, { note: m[3] ?? "", children: 0 });
        stack.push(path);
      } else listed.add(path);
    }
    const covering = [];
    for (const [path, { note, children }] of folders) {
      if (children) continue;
      const named = [...note.matchAll(/[\w.-]+\.[A-Za-z]+/g)].map((n) => `${path}/${n[0]}`);
      if (named.length) named.forEach((n) => listed.add(n));
      else covering.push(`${path}/`);
    }
    for (const f of listed) if (!tracks.has(f)) {
      masks.add(f);
      problems.push(`README.md: lists ${f}, which is not a tracked file on disk`);
    }
    for (const f of present.filter((f) => f.startsWith(`${root}/`))) {
      if (!listed.has(f) && !covering.some((c) => f.startsWith(c))) problems.push(`README.md: does not list ${f}`);
    }
  }
}

// Untracked Markdown files the check skipped, named (not read) so a new document is not
// missed for want of `git add`. Ignored files are never named.
const untracked = execFileSync("git", ["ls-files", "-z", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\0")
  .filter((f) => f.endsWith(".md"));
for (const f of untracked) console.log(masked(`note: ${f} is not tracked, so it was not checked`, [f]));

if (problems.length) {
  console.error(masked(problems.join("\n"), [...tracked, ...masks]));
  process.exit(1);
}
console.log(`check: ${tracked.length} tracked files, no problems`);
