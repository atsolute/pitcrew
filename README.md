<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/wordmark-dark.svg">
    <img src="docs/assets/brand/wordmark-light.svg" width="360" alt="The Pitcrew wordmark shows a racing helmet beside the name Pitcrew.">
  </picture>
</h1>

<p align="center"><strong>Drivers change. Pitcrew keeps the race going.</strong></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-blue?style=flat" alt="Pitcrew uses the MIT licence."></a>
  <a href="https://github.com/atsolute/pitcrew/releases/latest"><img src="https://img.shields.io/github/v/release/atsolute/pitcrew?style=flat" alt="See the latest Pitcrew release."></a>
  <a href="https://github.com/atsolute/pitcrew/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/atsolute/pitcrew/check.yml?style=flat&amp;label=Check" alt="See whether the Check workflow passed."></a>
</p>

<p align="center">Pitcrew is an agent skill that lets every session in Claude Code, Codex, Cursor and more pick up where the last one stopped, on any machine.</p>

![A real Start on a small demo repository finds an unpushed fix and asks whether search should be case-sensitive.](docs/assets/demo/start.gif)

## Fresh tyres, full tank, same race.

- **Pick up where you stopped.** Your next agent reads the handoff and checks it against Git.
- **Keep the docs true.** When a change makes a document wrong, the agent fixes both in the same commit.
- **Save your time for decisions.** The agent looks up the facts and asks only what you need to decide.

Imagine switching agents halfway through the notes app in the demo.

**Without Pitcrew**

> **You** — Let's finish search.<br>
> **Agent** — What's left?<br>
> **You** — Hang on. Did we push the blank-title fix? I need to find the other chat.

**With Pitcrew**

> **You** — Start.<br>
> **Agent** — The blank-title fix is committed but hasn't been pushed. Search has its own worktree.
> Should search be case-sensitive?<br>
> **You** — Ignore case. Add a test for missing titles first.

## House defaults

**Your agent commits and pushes finished, checked work to the working branch without asking.**
Unless you told it to push, it first checks once that you agree. It always asks first about releases,
anything users or the public will notice, spending, contacting people, publishing, deletions
and anything that cannot be undone.

Requesting a routine authorises its named steps, including cleanup of that session's
recorded scratch files. You can require approval for any step. Read the
[house defaults](skills/pitcrew/SKILL.md#house-defaults) before installing.

## Install

**Pick one route per agent.** Installing the skill and a plugin gives you two copies.
You'll need Git, Node.js 22.20 or newer for `npx`, and the GitHub CLI (`gh`) for GitHub steps.

### Recommended · npx skills

Run this in your repository and choose your agent.

```sh
npx skills add atsolute/pitcrew
```

This works with every [agent the installer supports](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).
Add `-g` to install for all your projects. The installer has its own
[telemetry](https://github.com/vercel-labs/skills/blob/main/docs/troubleshooting.md#telemetry).
Set `DISABLE_TELEMETRY=1` in your environment before running it to turn off telemetry
and the installer's security audits.

Update with `npx skills update pitcrew -p` or uninstall with `npx skills remove pitcrew`.
For a global install, use `npx skills update pitcrew -g` or `npx skills remove pitcrew -g`.
Start never updates Pitcrew. When a newer release is out, it tells you how to update
through the installer you used.
Updates with medium or high audit findings can still install, so read the
[audits](https://skills.sh/atsolute/pitcrew/pitcrew) first.
Project copies from this installer follow the project's lock and restore command.

### Claude Code plugin

Inside Claude Code, run these one at a time.

```text
/plugin marketplace add atsolute/pitcrew
/plugin install pitcrew@pitcrew
```

The skill is `pitcrew:pitcrew`. Use `/pitcrew:pitcrew start` with this route.
To update, run `claude plugin update pitcrew@pitcrew` in your terminal and restart Claude Code.
To update at each start instead, run `/plugin`, open **Marketplaces**, choose `pitcrew`
and turn on auto-update. Third-party marketplaces start with it off.
`claude plugin marketplace update pitcrew` only refreshes the listing.
To uninstall, run `claude plugin uninstall pitcrew@pitcrew`.

### Codex plugin

```sh
codex plugin marketplace add atsolute/pitcrew
codex plugin add pitcrew@pitcrew
```

To update, run `codex plugin marketplace upgrade pitcrew` and then
`codex plugin add pitcrew@pitcrew` again.
To uninstall, run `codex plugin remove pitcrew@pitcrew`.

### GitHub CLI · 2.96+ (preview)

```sh
gh skill install atsolute/pitcrew
```

Choose `pitcrew` and your agent at the prompts. Update with `gh skill update pitcrew`.
To uninstall, run `gh skill list --json skillName,sourceURL,scope,path` and remove
only the `pitcrew` directory for that install. Several agents can share it.

## Box, box.

In a new repository, run `/pitcrew setup` first. The agent reads what's there,
merges the instructions into your existing documents and asks before changing
settings outside the working tree.

Then run **`/pitcrew start`**, **`$pitcrew start`** in Codex, or just say **“Start”**.
The agent comes in, the crew reads where things stand, and you choose the next task
before it goes back out. Open with **“carry on”** instead and it goes straight on with the first
planned step that needs nothing from you.

When you're done, say **“End session”**. The agent records what's finished, what's
still open and where to begin next time. Try “Start” in a fresh chat.

Plain words work for every job. In Codex, replace `/pitcrew` with `$pitcrew`.

| Command | Ask your agent to |
| --- | --- |
| `/pitcrew start` | Read the handoff, check the repository and suggest what to do next. Say “carry on” to have it begin. |
| `/pitcrew end` | Clean up this session's scratch files and leave the next handoff. |
| `/pitcrew setup` | Set up the repository's documents, agent settings and branch protection. |
| `/pitcrew check` | Report gaps and contradictions, then wait for you to choose fixes. |
| `/pitcrew release` | Follow your release process, deploy an approved release or help undo a release. |
| `/pitcrew lesson` | Draft a lesson about the method for your review. |
| `/pitcrew preferences` | Set or revise how you like to work across projects. |
| `/pitcrew machine` | Prepare another machine and flag sign-ins or keys you need to provide. |
| `/pitcrew toolbox` | Review recommended skills, tools and settings for your machines. |

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/overview-dark.svg">
  <img src="docs/diagrams/overview-light.svg" alt="Your agent chooses a Pitcrew job, applies repository rules and personal preferences, and asks before sharing a lesson.">
</picture>

Three layers tell the agent how to work. **The skill** supplies defaults.
**Your preferences** override them across projects. **The repository's `AGENTS.md`**
wins inside that repository, but whatever you want to be asked about first is still asked.

The handoff travels with the code. In this repository, open [AGENTS.md](AGENTS.md),
[PLAN.md](PLAN.md) and [MEMORY.md](MEMORY.md) to see what the next agent will read.

| File | What belongs there |
| --- | --- |
| `AGENTS.md` | How to run checks, which branch to use and which commands can destroy data or spend money. |
| `PLAN.md` | What's done, what's open and the next session's starting point. |
| `MEMORY.md` | Decisions, reasons and lessons worth keeping. |
| `docs/decisions/` | Product repositories keep architecture decision records (ADRs) here. Only records you accept bind future work. |

[See the other diagrams](docs/diagrams/README.md) for sessions, workers, releases, lessons and the trial.

## Works with

Claude Code, Codex, Cursor, Gemini CLI, Antigravity and other agents that read Agent Skills.
[Orca](skills/pitcrew/references/orca.md) is optional. With Orca, your agent can hand
work to Codex, Grok or Antigravity and check the result. Claude can coordinate but
never runs as an Orca worker under the house defaults.

## Privacy

Pitcrew itself sends nothing anywhere. It's a set of instructions. Your agent reads
and writes files in your repository and, with your agreement, saves preferences in
its own instructions file. Your agent, installer and tools have their own data practices.

Before a lesson goes upstream, the agent shows you the full anonymised draft and
the public address. It waits for your approval before posting.

## Status

**[Latest release](https://github.com/atsolute/pitcrew/releases/latest)** · Used daily by its maintainer.

[How Pitcrew is tested](evals/README.md) has the results so far, with the misses and what is still
untested. The numbers are small.

## FAQ

**Does it work without Orca?**

Yes. One agent can handle the whole session.

**Will it change my repository without asking?**

Yes, within the work you request and the [defaults](#house-defaults).
To look around first, use `/pitcrew check`. It reports before making any fixes.

**How do I turn off a default?**

Use `/pitcrew preferences` for all projects. For one repository, put the exception
under “Defaults turned off” in the “Project specifics” section of `AGENTS.md`.
For example, “Ask before every push.”

**What about GitLab or another host?**

Local work and handoffs still work. The agent defers GitHub-only steps.

**How do I send a lesson or report a bug?**

Use [Skill gap](https://github.com/atsolute/pitcrew/issues/new?template=skill-gap.yml)
for a lesson about the method or [Bug](https://github.com/atsolute/pitcrew/issues/new?template=bug.yml)
for unexpected behaviour. [Report security problems privately](SECURITY.md).

## What is inside

```text
skills/pitcrew/
├── SKILL.md                 jobs, repository instructions and house defaults
├── references/
│   ├── start.md
│   ├── end-session.md
│   ├── setup.md
│   ├── check.md
│   ├── working-rules.md     everyday work, checks and commits
│   ├── orca.md              optional workers
│   ├── release.md
│   ├── learning.md
│   ├── onboarding.md        personal preferences
│   ├── machine.md
│   ├── toolbox.md
│   └── sources.md
└── assets/
    ├── templates/           AGENTS.md, CLAUDE.md, MEMORY.md, PLAN.md, PERSONAL.md
    ├── claude-settings.json
    ├── main-ruleset.json
    └── agents-setup.mjs
```

## Contributing

Share a lesson through the [Skill gap form](https://github.com/atsolute/pitcrew/issues/new?template=skill-gap.yml).
For a code or documentation change, sign your commits and open a pull request against
`dev`. See [Contributing](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md)
and our [security policy](SECURITY.md).

## Licence

[MIT](LICENSE)
