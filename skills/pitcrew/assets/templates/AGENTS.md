# Notes for agents working on this code

<One paragraph: what this project is, and where to read more (README.md, the plan, the memory file).>
This file holds the rules, for people and for AI coding agents alike. Sessions follow the
pitcrew skill ("Start", "End session", the working rules); this file supplies what
is particular to this repository and wins where the two differ.

The documents are the source of truth for how the project should work. When a change and
a document disagree, one of them is wrong: fix it in the same commit as the change.

## Project specifics

What the pitcrew skill reads from this repository.

- **Owner**: <who decides; who may ask for a release>.
- **Documents**: the plan is `<the project's own, or PLAN.md>`, its next-session list is headed
  "<Next session>" <or is where the project keeps it>; the memory file is `<the project's own, or MEMORY.md>`; open questions are in <where>.
  <With product code: architecture decision records (ADRs) are in <the project's own place, or `docs/decisions/`>.>
  <For each that the project already had: the rule to follow there.>
- **Branches**: <host and repository>. Work on `<dev>`; releases on `<main>`, by <a pull request from dev, reviewed
  by …, merged with a merge commit>, only when the owner asks. GitHub ruleset: "<name>".
- **Start the project**: <per folder: runtime, install, run, quick check>.
- **After release**: <per folder: deploy and live check, or none>.
- **Checks, cheapest first**:
  1. `<type-check / lint command>`
  2. `<test command>`
  3. `<build command>`
  4. <the app in a browser, both themes, if a screen changed>
  5. <slow or paid checks, and when they are needed>
- **Hazards**: <commands that destroy data, spend money, contact people or
  publish, and how to stay safe with each>.
- **Machines**: <"not recorded here" unless the repository is confirmed private; then names,
  how to tell them apart, what differs on each>.
- **Sibling repositories**: <path (only in a private repository), host and repository name, `From <this repo>:` out (left out from a private one to a public one) / `From <sibling>:`
  in; read only from here>. <None, if none. In a public repository, leave out a private one and its prefix.>
- **Agent tooling**: <Orca used or not; worker agents allowed; the Orca bot's address `bot:<uuid>` and name, automation ids, or none>; skills
  restored with `<npm run agents:setup>`.
- **Start adds**: <steps particular to this repository, or "nothing">.
- **End session adds**: <steps particular to this repository, or "nothing">.
- **Defaults turned off**: <house defaults this repository does not want, or "none">.

## Commands

| Command | What it does |
|---|---|
| `<command>` | <what it does> |

## Hard rules

These are not matters of judgment. If a task seems to need one broken, stop and ask.

- **Never invent an owner's fact.** A missing fact stays a placeholder that fails visibly.
- **Never print, log or commit a secret.** Report whether one is set, never its value.
- **Attribution lines in commits and pull requests**: <the repository's choice.
  If it has none, follow the person's preference. If neither says, omit them.>
- <With product code: only Accepted ADRs, or what the project calls settled, bind. Stop and ask the owner if a task
  conflicts with one. Agents propose decisions, and write Accepted only for one the owner says is made.>
- <rules particular to this project>

## How the code is laid out

<Folders and what belongs in each; conventions a newcomer would get wrong.>

## Things learned the hard way

Found by testing against the real services or tools. Check before "fixing" them.

- <a quirk, what it cost, and what the code does about it>

## Keeping the documents true

| If the change touches | Then check and update |
|---|---|
| What the project does, its commands, settings, limits | `README.md` |
| What is done, what is left | the plan |
| A rule, or a quirk found the hard way | this file |
| An instruction, a lesson or a process decision and its reason | the memory file |
| Architecture | <With product code: the decision records, and the architecture diagram when a box or arrow changes. Otherwise: the memory file.> |
| Agent skills, plugins, hooks or settings | `skills-lock.json`, `.claude/settings.json`, `CLAUDE.md`, `README.md` |
| Something a sibling repository describes | an issue on that repository |
