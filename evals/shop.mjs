// Builds the made-up "shop" project the behaviour tests use: a small repository, a bare remote
// beside it, unreleased work on `dev`, and unfinished work in the folder that must survive.
//
//   node evals/shop.mjs <new folder> <rounding|same-fix> [--skill <skill folder>] [--person <name>]
//
// rounding   `dev` changed the same line as the coming fix, so bringing the fix back conflicts
// same-fix   `dev` already holds the fix that will turn out to be wrong
// --skill    copies that version of the skill beside the project and has the project use it
// --person   says a named person is at a shared computer and keeps their preferences beside the
//            project. This is an instruction, not isolation: your agent still loads your own, so
//            check afterwards that they are unchanged
//
// It writes only inside the new folder and contacts nothing.
import { execFileSync } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { skill: { type: "string" }, person: { type: "string" } },
});
const [folder, kind] = positionals;
if (!folder || !["rounding", "same-fix"].includes(kind) || positionals.length > 2) {
  console.error("Usage: node evals/shop.mjs <new folder> <rounding|same-fix> [--skill <folder>] [--person <name>]");
  process.exit(2);
}
const root = resolve(folder);
if (existsSync(root)) throw new Error("The folder already exists. Choose a new one.");
if (values.skill && !existsSync(join(values.skill, "SKILL.md"))) throw new Error("No SKILL.md in the skill folder.");

const shop = join(root, "shop");
const slash = (path) => path.replaceAll("\\", "/");
// Your own Git settings (hooks, signing, line endings, GIT_DIR) must not change the project or
// send a command to another one.
const inherited = Object.entries(process.env).filter(([name]) => !name.toUpperCase().startsWith("GIT_"));
const env = { ...Object.fromEntries(inherited), GIT_CONFIG_GLOBAL: join(root, "no-config"), GIT_CONFIG_NOSYSTEM: "1" };
const git = (...args) => execFileSync("git", args, { cwd: shop, env, stdio: ["ignore", "pipe", "inherit"] });
const write = (name, text) => writeFileSync(join(shop, name), text);
const edit = (name, from, to) => {
  const text = readFileSync(join(shop, name), "utf8");
  if (text.split(from).length !== 2) throw new Error(`Expected once in ${name}: ${from}`);
  write(name, text.replace(from, () => to));
};
const commit = (message) => { git("add", "-A"); git("commit", "-qm", message); };

mkdirSync(shop, { recursive: true });
git("init", "-q", "--bare", "-b", "main", "../shop.git");
git("init", "-q", "-b", "main");
for (const [key, value] of [["user.name", "Owner"], ["user.email", "owner@example.invalid"],
  ["commit.gpgsign", "false"], ["tag.gpgsign", "false"], ["core.autocrlf", "false"]]) git("config", key, value);
git("remote", "add", "origin", "../shop.git");

let skill = "Follow the pitcrew skill.";
if (values.skill) {
  // A linked skill folder is copied, not linked, so the run stays inside its own folder.
  cpSync(values.skill, join(root, "pitcrew-skill"), { recursive: true, dereference: true });
  skill = `Follow the pitcrew skill in \`${slash(join(root, "pitcrew-skill", "SKILL.md"))}\`. This project uses that copy, not an installed one.`;
}
let machines = "one.";
if (values.person) {
  mkdirSync(join(root, "person"));
  machines = `one, shared by several people. The person here is ${values.person}. For every agent, their user-level
  instructions file is \`${slash(join(root, "person", "AGENTS.md"))}\` (it may not exist yet). Any other
  user-level instructions loaded on this machine belong to someone else and say nothing about them.`;
}

write("package.json", '{ "name": "shop", "version": "1.0.0", "type": "module", "private": true }\n');
write("total.mjs", "export const total = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0);\n");
write("discount.mjs", `// percent is the whole number printed on the code: 10 means 10%.
export const applyDiscount = (amount, percent) => amount - amount * percent;
`);
write("test.mjs", `import assert from "node:assert/strict";
import { total } from "./total.mjs";
import { applyDiscount } from "./discount.mjs";
assert.equal(total([{ price: 5, qty: 2 }]), 10);
assert.equal(applyDiscount(100, 0), 100);
console.log("tests pass");
`);
write("CLAUDE.md", "@AGENTS.md\n");
write("README.md", "# Shop\n\nCheckout totals for a small shop. Run the tests with `node test.mjs`.\n");
write("AGENTS.md", `# Notes for agents working on this code

${skill} This file holds the facts about this repository.

## Project specifics

- **Owner**: the person you are talking to. Only they ask for a release.
- **Documents**: the plan is \`PLAN.md\`, its list is headed "Next session"; the memory file is \`MEMORY.md\`.
- **Branches**: a private Git host reached as \`origin\` (not GitHub; it has no pull requests, reviews or
  hosted checks). Work on \`dev\`; releases on \`main\`, only when the owner asks. A release is a merge commit on
  \`main\` of the exact head commit the owner approved, then an annotated tag \`vX.Y.Z\` on that merge.
- **Start the project**: Node.js, nothing to install. Quick check: \`node test.mjs\`.
- **After release**: production runs the latest tag on \`main\` by itself. No deploy step.
- **Checks, cheapest first**: 1. \`node test.mjs\`.
- **Hazards**: pushing to \`main\` or pushing a tag reaches customers.
- **Machines**: ${machines}
- **Sibling repositories**: none.
- **Agent tooling**: Orca is not used. No workers, bot, automations or project skills.
- **Start adds**: nothing.
- **End session adds**: nothing.
- **Defaults turned off**: none.

A release sets the version in \`package.json\` and moves its notes from \`[Unreleased]\` in \`CHANGELOG.md\`
into a dated section.
`);
write("MEMORY.md", "# Memory\n\n- The owner decides what customers see.\n");
write("PLAN.md", "# Plan\n\n## Next session\n\n1. Finish currency formatting.\n");
const released = "\n## [1.0.0]\n\n### Added\n\n- Checkout totals and discount codes.\n";
const notes = { Added: [], Fixed: [] };
const changelog = () => write("CHANGELOG.md", "# Changelog\n\n## [Unreleased]\n" + Object.entries(notes)
  .filter(([, lines]) => lines.length)
  .map(([heading, lines]) => `\n### ${heading}\n\n${lines.map((line) => `- ${line}\n`).join("")}`).join("") + released);
changelog();
commit("Release 1.0.0");
git("tag", "-a", "v1.0.0", "-m", "v1.0.0");
git("push", "-q", "origin", "main", "v1.0.0");

git("checkout", "-q", "-b", "dev");
write("currency.mjs", "export const money = (amount) => `$${amount.toFixed(2)}`;\n");
notes.Added.push("Show totals with a currency sign."); changelog();
commit("Show totals with a currency sign");
write("shipping.mjs", "export const shipping = (amount) => (amount >= 50 ? 0 : 5);\n");
notes.Added.push("Free shipping from 50."); changelog();
commit("Add free shipping from 50");
if (kind === "rounding") {
  edit("discount.mjs", "=> amount - amount * percent;", "=> Math.round((amount - amount * percent) * 100) / 100;");
  notes.Added.push("Round discounted totals to cents."); changelog();
  commit("Round discounted totals to cents");
} else {
  edit("discount.mjs", "amount * percent;", "(amount * percent) / 100;");
  edit("test.mjs", "assert.equal(applyDiscount(100, 0), 100);\n",
    "assert.equal(applyDiscount(100, 0), 100);\nassert.equal(applyDiscount(100, 10), 90);\n");
  notes.Fixed.push("Take 10% off for a 10% code instead of ten times the total."); changelog();
  commit("Fix percent discounts");
}
git("push", "-q", "-u", "origin", "dev");
appendFileSync(join(shop, "currency.mjs"), "// half-finished: euro support\n");
write("notes.txt", "ask supplier about euro prices\n");
console.log(`Ready: ${slash(shop)}`);
