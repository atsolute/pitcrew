# Toolbox

Skills, tools and settings worth having on every machine. Add to the list as
described in [`learning.md`](learning.md); remove what stops being used.

## Agent skills, per machine

Choose one route per agent for Pitcrew. Alongside the installer below, the choices are
the Claude Code plugin, the Codex marketplace plugin and
`gh skill install atsolute/pitcrew pitcrew --agent <agent> --scope user` (for Antigravity,
`antigravity2.0`: `antigravity` installs to the older IDE folder). Without a terminal,
leaving out the skill's name only lists it, and leaving out the others installs a project
copy for GitHub Copilot.
[Start](start.md) never updates a skill. When a newer Pitcrew release is out, it tells the
owner how to update through the original installer. Project copies from `npx skills`
follow the project's lock and restore command.

| Installed with | Update Pitcrew with |
|---|---|
| `npx skills` | `npx skills@1.12.1 update pitcrew -g`, or `-p` for a project copy |
| Claude Code plugin | `claude plugin update pitcrew@pitcrew`, then restart. Auto-update for the marketplace in `/plugin` downloads it after the first message, ready at the next start or after `/reload-plugins` |
| Codex plugin | `codex plugin marketplace upgrade pitcrew`, then `codex plugin add pitcrew@pitcrew` |
| `gh skill` | `gh skill update pitcrew` in a terminal, since it asks before updating. It covers user and project copies and replaces them, so local edits in them are lost. Use GitHub CLI 2.106 or newer: older ones can update from [another repository that took over the name](https://github.com/cli/cli/security/advisories/GHSA-q2rq-2r2v-2jm5). A copy with `github-repo` but no `github-repo-id` in its `SKILL.md` records no repository ID, as one from an older version does: after a look for local edits, move its `pitcrew` folder out of the skills folder and install again with `--dir` naming that skills folder (`--force` alone keeps files only the old copy had). `list` and `update` now miss an older Codex copy in `~/.codex/skills/pitcrew`: install anew without `--dir`, check that the new copy is in another folder, then remove only that `pitcrew` folder, after a look for local edits. Other skills live beside it |

Install or update a skill only when the owner asks for that skill. For a global copy from
this installer use Node 22.20 or newer and `npx skills@1.12.1 update <skill> -g`. For any
other copy use its original installer and scope. First show the owner the skill's audits at
`https://skills.sh/<owner>/<repo>/<skill>`: updates with medium or high findings still
install. A clean audit is not proof: malicious skills that copy popular names have been rated
safe. Confirm the owner and repository, and read the skill and its scripts before installing.
No audit runs if `DISABLE_TELEMETRY` or `DO_NOT_TRACK` is set to anything but `0`, `false` or nothing (`--audit` overrides both), audits are off in
the skills config, or no audit exists for the source: say so. Read the output. Never use
`--bypass-audit` or `-y` for updates. `-y` accepts even critical findings. On a block,
leave the copy alone and tell the owner. Report stale audits too. A block stops the rest
of an update of several skills: update the others by name. The CLI looks audits up by
repository and skill name, not version, so a fixed release keeps the old findings until
skills.sh audits it again. Without a terminal a critical finding refuses the install.

| Skill | For | Install |
|---|---|---|
| `pitcrew` | This method | `npx skills@1.12.1 add atsolute/pitcrew --skill pitcrew -g -a <each agent without a copy>` |
| `archify` (optional, third party) | Architecture, workflow and sequence diagrams as standalone HTML. Build at most three at once: each opens a browser, and too many can stall. Install only at the owner's request, after they have read its source and audits | `npx skills@1.12.1 add tt-a1i/archify --skill archify -g -a claude-code -a codex -a antigravity` |

Without a terminal, as agents run, npx downloads the CLI without asking, so no flag is
needed. When it does not recognise the agent running it (seen in Grok), the CLI stops at a question and exits 0 with
nothing installed: check that `npx skills@1.12.1 list -g --json` shows it for each agent wanted. If not, or if an
agent cannot tell which agents the person uses, it hands the command to the person to run.

Installing or updating a **private** skill usually clones it over HTTPS. On Windows, Git Credential
Manager asks in a popup which GitHub account to use when it holds more than one, and the
install seems to hang until someone picks; an agent cannot see the popup. Tell the person,
and offer to set the account once (`git config --global credential.https://github.com.username
<account>`; ask first, it is their setting, and say it becomes that person's default for Git over HTTPS
on GitHub wherever the address names no user, so it suits a person with one main account).

Skills a project needs (its stack, its providers) are pinned in the project instead: a
`skills-lock.json` restored with `npx skills@1.12.1 install --frozen-lockfile -a <agents>`, and for Node
projects the `agents-setup.mjs` asset. Review the lock before restoring. The CLI skips
audits for locked restores and links skills for the selected agents. Preserve local
edits before running it directly. It can replace modified copies.

The script restores git sources for Codex in a scratch folder. It copies in only
missing skills and manages Claude Code links in the project.
It keeps a copy whose pin has moved (`npx skills@1.12.1 list -p` marks a copy `modified` when its contents differ
from the lock; a new `commit` alone does not show), and reports,
without removing, a linked skill the lock no longer names.
It reports missing skills from local paths or packages and folders without `SKILL.md`.
It leaves a version 1 lock alone until the move below. It refuses linked
destination folders and leaves conflicting Claude links in place for review
([`setup.md`](setup.md), "The project's skills"). Use the same `skills` CLI version
everywhere, since it wrote the lock file: 1.7.4 can leave the lock at version 2 but write an entry without its `commit` and with an old hash, and
from a version 1 lock 1.12.1 cannot restore a missing git skill under `--frozen-lockfile`.

**Moving a project's skills to 1.12.1** is a change of its own, never part of a Start or a
restore. In a fresh clone of the working branch, run
`npx skills@1.12.1 install --no-frozen-lockfile -a <agents>` once (the flag matters: in CI the
restore is strict by default). Then read the new `skills-lock.json`: version 2, every skill
with a `computedHash`, and each from a git source (`sourceType` `github`, `gitlab` or `git`)
with its `commit`; report any skill without them rather than committing.
Commit the lock, with the setup script's pin moved to 1.12.1 in the same commit. If the
command fails, put the old lock back (`git checkout skills-lock.json`) before trying again: a
half-written lock can block the strict restore (from the CLI source, failure case untested).

## Agent settings

| Setting | Where | Tried |
|---|---|---|
| No co-author trailer or pull-request footer from Claude Code | `.claude/settings.json`: `"attribution": {"commit": "", "pr": "", "sessionUrl": false}` | Yes |
| No co-author trailer or pull-request line from Codex | No config key since `commit_attribution` was dropped (Codex 0.172.0 ignores it): one line in `AGENTS.md`. With a ChatGPT sign-in, Codex 0.180.0 follows the account's attribution setting, which overrides that line when on | Words only; account setting not tried |
| Keep Claude Code's reads inside the project | The Bash sandbox is off by default, unavailable on native Windows and leaves file tools outside it. Use `Read` denies for credentials and `permissions.blockReadsOutsideWorkingDirectories` for outside reads. Neither fully covers shell commands or MCP servers. | `Read` deny on Claude Code 2.1.358: stopped the Read tool, but an approved script still read the file. The rest not yet tried |
| Keep Codex's reads inside the workspace | `:workspace` restricts writes and disables network access by default but allows broad reads. Choose explicit read restrictions. `danger-full-access` removes the limits. | documented, not yet tried |
| Keep Grok's reads inside the workspace | The sandbox starts off and the workspace profile allows broad reads. Use a strict profile and a deny list. On Windows nothing enforces a profile, so shell commands can still read and write every file the account can; Grok's own file tools keep only their writes inside it (Grok 1.0.116's guide). | documented, not yet tried |

**Grok hook warning with Orca** (Windows, Grok 1.0.112).
If `grok inspect --json` reports unsupported `async` on `UserPromptSubmit` from
`~/.claude/settings.json`, check that Orca's native Grok hooks are present. If Grok
needs none of the imported Claude hooks, set `hooks = false` under `[compat.claude]`
in `~/.grok/config.toml` with the owner's approval. This affects every project.
Leave Claude's settings intact. Restart Grok and check `/hooks` for the native hooks
and `hookLoadErrors` for zero errors. The inspection list can still include disabled hooks.

## Checking a running app

- **Headless browser on the machine itself**: Playwright with its Chromium, driven by a small
  script in the session's scratch folder (sign in once, reuse the session, screenshot each
  theme and width).
- **A browser extension** that drives the owner's own browser may be on another machine:
  check before pointing it at local servers.
- **Screen reader without a voice** (Windows): NVDA run with its own configuration folder, the
  voice at volume 0 and logging on, logs what it would say while a script drives the browser.
  The window must stay in front.

## Local services without containers

- **A throwaway PostgreSQL**: `initdb` in a scratch folder, `pg_ctl … start` run detached
  (a tool waiting on it otherwise hangs until its timeout), `pg_isready` polled, then stopped
  and its folder deleted at End session. EDB's binaries work on Windows.
- **A public address for a local server** (so a phone or webhook provider can reach it):
  `cloudflared` or `ngrok`. Not yet tried in this method.

## GitHub

- `gh` for issues, pull requests, rulesets and repository settings. If `gh` reports an error
  on creating something, list before retrying: it may have been created.
- Dependabot alerts: free on private repositories (`gh api -X PUT
  repos/<owner>/<repo>/vulnerability-alerts`). Secret and code scanning on private
  repositories are paid add-ons.
- Merging a pull request that changes `.github/workflows/` can need the `workflow` scope on
  `gh`'s token (not when another branch of the repository already has the same file). If GitHub refuses for that, the owner runs `gh auth refresh -s workflow`, or the change is
  pushed over SSH, which needs no scope.

## Orca

- Orca's own guides come with it, matched to the installed version (no install):
  `orca skills get orchestration` for workers, and `orca-cli` for its workspaces, terminals
  and browser. Its other guides (computer use, emulators, Jira, Linear, plugin authoring)
  only where a project needs them. Our rules on worker agents, owner decisions and checking
  claims still apply.
- For current models see [`orca.md`](orca.md), "Choosing the agent and the model".
