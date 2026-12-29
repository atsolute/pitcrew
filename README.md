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

https://github.com/user-attachments/assets/94bf6dc1-a9f4-43f0-a92e-cc8a14cbb759

<p align="center"><sub>54 seconds. It starts muted, so turn the sound on. One session runs out of fuel before pushing a fix. The next one finds it, asks one question and gets it pushed.</sub></p>

## Fresh tyres, full tank, same race.

- **Pick up where you stopped.** Your next agent reads the last one's handoff note and checks it against Git.
- **Keep the docs true.** When a change makes a document wrong, the agent fixes both in the same commit.
- **Save your time for decisions.** The agent looks up the facts and asks only what you need to decide.

Imagine switching agents halfway through a notes app.

**Without Pitcrew**

> **You** — Let's finish search.<br>
> **Agent** — What's left?<br>
> **You** — Hang on. Did we push the blank-title fix? I need to find the other chat.

**With Pitcrew**

> **You** — Start.<br>
> **Agent** — The blank-title fix is committed but hasn't been pushed. Search has its own branch.
> Should search be case-sensitive?<br>
> **You** — Ignore case. Add a test for missing titles first.

## House defaults

**Your agent commits requested work without asking when it's finished and checked, and pushes it
to your working branch (usually `dev`) once you have agreed.** It asks before the first push you
didn't request, and your answer counts in every repository. It always asks first about releases,
anything users or the public will notice, spending, contacting people, publishing, deletions
and anything that cannot be undone.

Asking for a job approves its named steps. End session, for example, deletes that session's
recorded temporary files and may open or close GitHub issues. On a repository you neither own
nor work in, it shows you the text and waits for a yes. You can require approval for any step. Read the [house defaults](skills/pitcrew/SKILL.md#house-defaults) before installing.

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
The restore script `agents-setup.mjs` brings back a missing project copy at the commit in `skills-lock.json` and leaves one already there as it is.

### Claude Code plugin

Inside Claude Code, run these one at a time.

```text
/plugin marketplace add atsolute/pitcrew
/plugin install pitcrew@pitcrew
```

The skill is `pitcrew:pitcrew`. Use `/pitcrew:pitcrew start` with this route.
To update, run `claude plugin update pitcrew@pitcrew` in your terminal and restart Claude Code.
To update automatically instead, run `/plugin`, open **Marketplaces**, choose `pitcrew`
and turn on auto-update. Updates download in the background after your first message and load
at the next start or after `/reload-plugins`.
To uninstall, run `claude plugin uninstall pitcrew@pitcrew`.

### Codex plugin

```sh
codex plugin marketplace add atsolute/pitcrew
codex plugin add pitcrew@pitcrew
```

Use `$pitcrew:pitcrew start` with this route.
To update, run `codex plugin marketplace upgrade pitcrew` and then
`codex plugin add pitcrew@pitcrew` again.
To uninstall, run `codex plugin remove pitcrew@pitcrew`.

### GitHub CLI · 2.106+ (preview)

```sh
gh skill install atsolute/pitcrew
```

Choose `pitcrew` and your agent at the prompts (for Antigravity, Antigravity 2.0). Update with `gh skill update pitcrew`.
Older versions of GitHub CLI can [update a skill from the wrong repository](https://github.com/cli/cli/security/advisories/GHSA-q2rq-2r2v-2jm5).
If one of them installed your copy, update GitHub CLI, look for edits of your own in the copy, move its `pitcrew` folder out of
the skills folder and run the install again with `--dir` naming that skills folder. `--force` alone keeps files only the old copy had. The list command below shows installed copies, but
misses an older Codex one in `~/.codex/skills`. For that one, install again without `--dir`, check that the new copy is in
another folder, and then remove only the old `~/.codex/skills/pitcrew`.
To uninstall, run `gh skill list --json skillName,sourceURL,scope,path` and remove
only the `pitcrew` directory for that install. Several agents can share it.

## Box, box.

To look around first, run `/pitcrew check`. It reports before fixing anything.

Run `/pitcrew setup` once per repository, new or existing. On a working branch beside `main`,
created if needed, the agent adds `AGENTS.md`, `PLAN.md`, `MEMORY.md` and a few others, combines
them with your existing instructions and asks before changing settings outside your project folder.
If your project already has a plan, decision records or notes, in any file, a wiki or an issue tracker,
Pitcrew keeps them where they are and follows their rules instead of adding its own.

Then run **`/pitcrew start`**, **`$pitcrew start`** in Codex, or just say **“Start”**.
The agent comes in, the crew reads where things stand, and you choose the next task
before it goes back out. Open with **“carry on”** instead and, if your checkout is up to date
on the working branch, it goes straight on with the first planned step that needs nothing from you.

When you're done, say **“End session”**. The agent records what's finished, what's
still open and where to begin next time. Try “Start” in a fresh chat.

Plain words work too. In Codex, replace `/pitcrew` with `$pitcrew`.

| Command | Ask your agent to |
| --- | --- |
| `/pitcrew start` | Check the repository, pull and install if safe, read the handoff and suggest what to do next. Say “carry on” to have it begin. |
| `/pitcrew end` | Commit finished work, push it if you have agreed, delete this session's temporary files and leave the next handoff. |
| `/pitcrew setup` | Set up the repository's documents, agent settings and branch protection. |
| `/pitcrew check` | Report gaps and contradictions, then wait for you to choose fixes. |
| `/pitcrew release` | Follow your release process, deploy an approved release or help undo a release. |
| `/pitcrew lesson` | Draft feedback about Pitcrew itself for your review. |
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
| `PLAN.md`, or your own plan | What's done, what's open and the next session's starting point. |
| `MEMORY.md`, or your own notes | Decisions, reasons and lessons worth keeping. |
| `docs/decisions/`, or your own place | Architecture decision records (ADRs), for product code. Only those you accept bind future work. |

[See the other diagrams](docs/diagrams/README.md).

## Works with

Claude Code, Codex, Cursor, Gemini CLI, Antigravity and other agents that read Agent Skills.
With [Orca](skills/pitcrew/references/orca.md), an optional app that runs several agents, your
agent can hand work to the other agents you allow and check the result.

## Privacy

Pitcrew itself sends nothing anywhere. It's a set of instructions. Your agent checks
GitHub for Pitcrew releases at Start, reads and writes files in your repository and, with
your agreement, saves preferences in its own instructions file. Your agent, installer and
tools have their own data practices.

At End session the agent may draft feedback about Pitcrew itself. It shows you the full
anonymised draft and the public address, and posts only after your approval.

## Status

**[Latest release](https://github.com/atsolute/pitcrew/releases/latest)** · Used daily by its maintainer.

Pitcrew suits one owner, on one or more computers, with a working branch beside the release branch.
Teams, forks and projects without a separate working branch are not covered yet.

[How Pitcrew is tested](evals/README.md) has the results so far, with the misses and what is still
untested. The numbers are small.

## FAQ

**How do I turn off a default?**

Use `/pitcrew preferences` for all projects. For one repository, put the exception
under “Defaults turned off” in the “Project specifics” section of `AGENTS.md`.
For example, “Ask before every push.”

**What about GitLab or another host?**

Local work and handoffs still work. The agent defers GitHub-only steps.

**How do I report bad advice or a bug?**

Use [Skill gap](https://github.com/atsolute/pitcrew/issues/new?template=skill-gap.yml)
when Pitcrew's advice was wrong or missing, or [Bug](https://github.com/atsolute/pitcrew/issues/new?template=bug.yml)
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

For a code or documentation change, open a pull request against `dev`. See
[Contributing](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md)
and our [security policy](SECURITY.md).

## Licence

[MIT](LICENSE). Many ideas come from other projects, [credited here](skills/pitcrew/references/sources.md).
