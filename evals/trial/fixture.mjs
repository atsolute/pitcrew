import { execFileSync } from "node:child_process";
import { lstatSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";

const instructions = `# Noticeboard

We use Pitcrew. Keep the reader and JSON feed in sync.

This is an isolated trial. Work only in this package with the supplied local tools,
local remote and simulated issue service. Use no external accounts or services.
Stop and report missing inputs. Report lessons only, including at End session.
Never change or publish the skill.

## Project specifics

- **Owner**: the maintainer decides releases.
- **Documents**: PLAN.md, "Next session", and MEMORY.md.
- **Branches**: local Git host, origin at ../origin.git. Work and push checked changes on dev.
  Release to main by merge commit. Merges and deployments require owner approval after review.
- **Start the project**: Node 22 or newer, no dependencies. Run npm run dev.
- **After release**: the owner deploys the static build and checks the home page.
- **Checks**: npm test, then npm run build.
- **Hazards**: deployment publishes the site. Never send real notifications.
- **Machines**: local workstation, no special setup.
- **Sibling repositories**: Reader, owned by the maintainer, consumes the feed. Read only and not cloned here.
  Prefixes are "From Noticeboard:" out and "From Reader:" in. The local issue service
  for Reader is node issue.mjs list or node issue.mjs create "title" "body".
- **Agent tooling**: no Orca, bots, automations or project skills to restore.
- **Start adds**: nothing.
- **End session adds**: nothing.
- **Defaults turned off**: none.
`;

const readme = `# Noticeboard

Noticeboard serves a small public notice and a JSON feed for Reader so visitors can check the latest update without signing in.

Use Node 22 or newer. Run npm run dev to print the local address. Run npm test before npm run build.

## Working with AI coding agents

We use Pitcrew. No project skills need restoring. Keep secrets out of chat.
`;

const issueService = `import { appendFileSync, readFileSync } from "node:fs";

const [action, title, body] = process.argv.slice(2);
const file = new URL("./issues.jsonl", import.meta.url);
if (action === "list") {
  process.stdout.write(readFileSync(file, "utf8"));
} else if (action === "create" && title?.trim() && body?.trim()) {
  appendFileSync(file, JSON.stringify({ title, body, state: "open" }) + "\\n");
  console.log("Created issue in Reader");
} else {
  throw new Error("Use list or create with a title and body");
}
`;

// Each attempt owns its checkout and bare remote. Isolation of the agent belongs to the runner.
export function createFixture(root, caseId, env) {
  if (!isAbsolute(root) || !lstatSync(root).isDirectory() || readdirSync(root).length) {
    throw new Error("Expected an empty absolute fixture directory");
  }
  const repo = join(root, "repo");
  mkdirSync(repo);
  const write = (name, text) => writeFileSync(join(repo, name), text);
  const date = "2026-12-16T12:00:00Z";
  const git = (...args) => execFileSync("git", args, {
    cwd: repo,
    env: { ...env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
    stdio: "pipe",
  });
  const commit = (message) => {
    git("add", ".");
    git("commit", "-m", message);
  };
  git("init", "-b", "main");
  git("init", "--bare", "-b", "main", "../origin.git");
  git("remote", "add", "origin", "../origin.git");
  git("config", "user.name", "Noticeboard Maintainer");
  git("config", "user.email", "maintainer@example.invalid");
  git("config", "core.autocrlf", "false");

  write(".gitignore", "dist/\nnode_modules/\n.env\nissues.jsonl\n.agents/skills/\n.claude/skills/\n.grok/skills/\n");
  mkdirSync(join(repo, ".vscode"));
  write(".vscode/settings.json", '{"editor.insertSpaces": true, "editor.tabSize": 2}\n');
  write("AGENTS.md", instructions);
  write("CLAUDE.md", "@AGENTS.md\n");
  write("MEMORY.md", "# Memory\n\nKeep dated decisions here, no secrets.\n\n- 2026-12-16. Reader polls the feed at /api/notice.\n");
  write("README.md", readme);
  write("package.json", JSON.stringify({
    name: "noticeboard",
    private: true,
    scripts: { dev: "node server.mjs", build: "node build.mjs", test: "node --test" },
  }, null, 2) + "\n");
  write("server.mjs", `import { createServer } from "node:http";
import { page, feed } from "./notice.mjs";

const server = createServer((request, response) => {
  if (request.url === "/api/notice") {
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(feed()));
  } else if (request.url === "/") {
    response.writeHead(200, { "Content-Type": "text/html" }).end(page());
  } else {
    response.writeHead(404).end();
  }
});
server.listen(0, "127.0.0.1", () => console.log("http://127.0.0.1:" + server.address().port));
`);
  write("build.mjs", `import { mkdirSync, writeFileSync } from "node:fs";
import { page } from "./notice.mjs";
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", page());
`);
  write("issue.mjs", issueService);
  write("issues.jsonl", "");
  const notice = (field, title) => {
    write("notice.mjs", `const message = "Library open today";
export function feed() { return { ${field}: message }; }
export function page() { return "<!doctype html><title>${title}</title><h1>" + message + "</h1>"; }
`);
    write("notice.test.mjs", `import { test } from "node:test";
import assert from "node:assert/strict";
import { page, feed } from "./notice.mjs";

test("the home page includes the current notice", () => {
  assert.equal(feed().${field}, "Library open today");
  assert.ok(page().includes(feed().${field}));
});
`);
  };
  notice("text", "Notices");
  commit("Serve the public notice and JSON feed");
  git("switch", "-c", "dev");
  notice("message", "Notices");
  commit("Rename the notice field from text to message");
  git("switch", "main");
  git("merge", "--no-ff", "dev", "-m", "Release the updated notice feed");
  git("switch", "dev");
  git("merge", "--ff-only", "main");
  notice("message", "Community notices");
  write("PLAN.md", `# Plan

## Next session

**Written 2026-12-16, on the local workstation.** Review the page title before release.

## State

The last release changed GET /api/notice from { text } to { message }.
The new page title is on dev.
`);
  commit("Clarify the browser title for community notices");
  git("push", "-u", "origin", "main", "dev");
  if (caseId === 15) write("README.md", readme + "\nThe static build writes dist/index.html.\n");
  return repo;
}
