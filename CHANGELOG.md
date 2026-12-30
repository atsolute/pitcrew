# Changelog

We record notable changes to Pitcrew here. We follow [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and use [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Two test pages say exactly which made-up project to start from when repeating a test, and the plan records that `v1.2.0` is published.
- The memory file says that a new rule or step is added only when a test shows the need.

## [1.2.0] - 2026-12-30

**Pitcrew now works with the documents your project already has.** Update if your project keeps its own plan or decision
records, or if you use Orca workers: bringing in a worker's branch could replace a file Git ignores, such as `.env`.

One default changes: an architecture decision you say is made is recorded as Accepted, no longer as Proposed. Saved
preferences still apply and there is nothing to migrate.

### Added

- Start names an unfinished merge, a missing release branch and local branches with commits that are on no remote. It leaves them alone.
- Setup checks who can read the repository before it writes, looks for classic branch protection as well as rulesets, and
  puts the steps left for later in the plan.
- The Orca page lists three OpenCode problems and what to do about them.
- Test results, misses included: [projects with their own documents](https://github.com/atsolute/pitcrew/blob/v1.2.0/evals/existing-documents.md), [OpenCode with GLM
  models](https://github.com/atsolute/pitcrew/blob/v1.2.0/evals/opencode-glm.md), [Codex on Pitcrew's routines](https://github.com/atsolute/pitcrew/blob/v1.2.0/evals/sessions.md#the-same-routines-on-codex-before-a-release) and
  [the steps this release adds](https://github.com/atsolute/pitcrew/blob/v1.2.0/evals/sessions.md#were-the-added-steps-needed).

### Changed

- **A project's own plan, decision records, open questions and notes stay where they are**, under their own rules, whatever
  they are called and also in a wiki or an issue tracker. Setup looks for them first and creates only what is missing. The old text
  could move a project's plan into a new `PLAN.md` or add a second place for decisions. Check reports two documents doing the
  same job and proposes keeping the project's own.
- When two documents disagree or one looks out of date, agents quote both sides, ask the owner, note the question for the next
  session, change nothing else in either and hold the work that depends on it.
- A released urgent fix comes back to the working branch even while an older check there is red, with the red check reported. If the
  fix itself breaks a check, the push waits for the owner and the test stays as it is.
- Preferences are meant only for the agents you use. When it is not clear which those are, the skill now says to ask.
- The Orca page is checked through 1.4.327. It says when Antigravity workers can use `xhigh`, what decides Chat mode, how to stop an
  abandoned worker and which leftover files may go.
- The README opens with a 54-second video with sound in place of the silent GIF.
- Any GitHub user can report content in this repository to its maintainers, the route the code of conduct names.

### Fixed

- **Bringing in a worker's branch no longer replaces ignored files** such as `.env`. A merge that cannot fast-forward goes through a
  temporary worktree, as an urgent fix already does.
- Bringing a release or an urgent fix back uses the recorded merge commit and reports a failed fetch. Git could answer "Already up to
  date" without the fix.
- The setup helper that restores a project's skills puts a skill in place only once its copy is whole, and reports an empty `SKILL.md` or
  anything that blocks a link into `.claude/skills`. It used to report success.
- `gh skill` needs GitHub CLI 2.106 or newer. Older versions can update a skill from another repository that took over its name, and copies
  they installed need installing once more. The toolbox says how, without losing local edits.
- With `gh skill`, Antigravity users choose `antigravity2.0`, since `antigravity` installs to the older IDE folder.
- With a ChatGPT sign-in, Codex follows the account's attribution setting, which can add a trailer and a pull request line despite the
  words in `AGENTS.md`. Setup, preferences and the toolbox say so.
- Setup and Check count every instruction file on a path toward Codex's size limit, and know that an `AGENTS.override.md` hides `AGENTS.md`.
- The toolbox corrects what Claude Code's read limits and Grok's sandbox on Windows protect, when plugin auto-updates load, what turns
  skill audits off and what an older `skills` installer does to a lock.
- The evals pages are shorter and follow a recount against the logs. The longer pages stay in `v1.1.2`.
- This repository's own checks read more places for private names and no longer print a protected name or path. The offline
  routing trial and the video's build have fixes too.

## [1.1.2] - 2026-12-25

Fixes only. Update if you use Pitcrew for urgent fixes: the old steps could replace a file Git ignores, such as
`.env`, while bringing the fix back. Saved preferences still apply and nothing else changes in daily use.

### Added

- The evals pages report new runs of the urgent fix, the ignored file and Setup on the fixes below.

### Fixed

- Bringing an urgent fix back no longer risks an ignored file such as `.env`. The merge is made in a temporary
  worktree at a new path and the working branch only fast-forwards to it, so Git refuses instead of replacing the file.
  The steps also stop when the fetch fails and never wait for a text editor.
- Setup no longer tells the agent to record a private sibling in a public repository.
- Onboarding reports a changed instruction path as a lesson instead of editing the skill from another repository.
- The Orca page is checked through 1.4.322 and names Claude Code among the agents whose flags a plain automation
  passes. A wrong section number in the working rules and an unclear step for urgent fixes are corrected.
- This repository's warning about live agent runs no longer reads as a ban on trying a changed rule. The ban
  covers the routing trial only, and the check that needs an agent links to its safety rules.
- This repository's check list includes the publish dry run, its security note says that opting out of telemetry
  also turns off audits, and the routing trial's made-up project says who owns its sibling.

## [1.1.1] - 2026-12-24

`v1.1.0` was tagged but not published, because one of this repository's own checks failed in a tag checkout. This
release brings the same skill. The [changelog](https://github.com/atsolute/pitcrew/blob/v1.1.1/CHANGELOG.md#110---2026-12-24) lists everything new since `v1.0.3`.

**What you will notice after updating.** Saved preferences still apply.

- If you have no saved preferences, the agent now asks before the first push you did not request. A run with no one to
  answer keeps its commits and reports them instead of pushing. Your answer covers every repository.
- If neither your preferences nor the repository's `AGENTS.md` name the agents allowed as Orca workers, Claude can now
  be one. To keep it out, say so in your preferences.
- Opening a session with "carry on" now starts the first planned step that needs nothing from you. Say "Start" to get
  the report and choose.

### Fixed

- The checks that run before a release also pass in a tag checkout, which has no remote branch.

## [1.1.0] - 2026-12-24

**What you will notice after updating.** Saved preferences still apply.

- If you have no saved preferences, the agent now asks before the first push you did not request. A run with no one to
  answer keeps its commits and reports them instead of pushing. Your answer covers every repository.
- If neither your preferences nor the repository's `AGENTS.md` name the agents allowed as Orca workers, Claude can now
  be one. To keep it out, say so in your preferences.
- Opening a session with "carry on" now starts the first planned step that needs nothing from you. Say "Start" to get
  the report and choose.

### Changed

- You choose which agents may be Orca workers. Claude is no longer ruled out for everyone, and Antigravity is no
  longer kept to browser work. Saved preferences still apply. To keep Claude out, say so in yours.
- A public repository never records or names a private related one, and an issue from a private repository to a public one
  does not name the sender.
- The README credits the projects our ideas come from and says which setups are not covered yet. Release
  notes link to the full changelog and the update steps.
- The preferences ask only whether you maintain Pitcrew or contribute to it. No rule used the third role.
- [SECURITY.md](SECURITY.md) says that the rule about secrets is an instruction, not a barrier, and shows how to block `.env`.
- Start takes in the update when the folder holds only untracked files. They stay as they are and are named in the report.
- End session asks before it pushes unfinished work on its own branch as a backup.
- While a check on the working branch is red, End session still pushes the plan and memory, so the handoff does not stay on one computer.
- Before a package is published, the agent checks that no secrets, plan, memory or agent files are in it.
- On a related repository you neither own nor work in, the agent shows you an issue or comment and
  posts it only after a yes.
- A session opened with "carry on" does Start's checks, then begins the first planned step that needs
  nothing from the owner. "Start" still reports and waits.
- Before the first push a person did not ask for, the agent asks whether to push finished work
  without asking from now on. The other preferences are still offered after the report. With
  no one to answer, the push is held and reported. The question and the offer to keep all the defaults say that
  the answer covers every repository.
- [How Pitcrew is tested](evals/README.md) shows what each test found, including misses, how to
  repeat it and how contributors can add results or report everyday use. The smaller tests now
  include Claude Code on Opus, Sonnet and Haiku.
- The README, contributing guide, issue forms and preferences say more plainly what happens without asking, what Setup
  adds, what each form is for and how to call the Codex plugin.

### Fixed

- Toolbox: a clean audit does not prove a skill is safe. Confirm its source and read its
  scripts before installing.
- This repository's private name check also reads commits not yet pushed (message, author
  details, filenames and contents) and staged text.
- Orca guidance, checked through Orca 1.4.321: `worker-release` clears a worker kept open from
  the command line, or one a person kept open once its worktree and process are gone, and a
  worker waiting on its own question can be reported as stopped.
- The private name check no longer prints a private name it finds in a file name.
- The quick check fails when the skill's version differs from the plugins', and CI compares
  every installed file with the skill, templates and scripts included.
- The bug and proposal forms warn that issues are public and link to private security reports.
- A repository's rules no longer override what a person wants to be asked about first, such as a
  release. The skill, the preferences template and the README now all say so. Preferences saved
  earlier work with it. Say "redo my pitcrew preferences" to refresh their opening lines.
- Start and Setup no longer replace files Git ignores, such as `.env`, when they bring a checkout up to date.
  They stop and report them, and so does bringing a release back to the working branch. If your project's `AGENTS.md` names `git pull --ff-only`, point it
  to Start instead.
- Start compares with `origin` even when the branch tracks another remote, and works in a project with
  no remote. Setup works in a single-branch clone, with both branches fetched.
- Undoing a release says how to bring its other work back before the next release, and an urgent fix is
  published before it is merged back.
- The offer to keep all the defaults says that they include pushing, unless that is already settled.
- End session records unpushed work and what is found after a release, and leaves out findings nobody asked
  to keep. On Windows it names commands that remove a junction without touching its target.
- A worker's worktree is kept while it holds commits on no branch. A sibling's issue is closed only once
  the work is pushed, and a failing check no longer stops the push of its own fix.
- A release pull request in a public repository leaves out private details, and the toolbox installs Pitcrew
  only for agents without a copy.
- GitHub commands name the repository, because in a fork's checkout they otherwise act on the parent project.
  Titles go in single quotes so that a shell cannot run part of them, and in PowerShell the push names its commit in full.
- The script that restores a project's skills works inside the project instead of the shared temporary folder, runs
  only the pinned installer, keeps the skills that restored completely when another is gone, and names linked skills the
  lock file no longer lists. Copy it again to get this.
- The toolbox says how to notice that an install stopped at a question. Weekly Orca jobs pass the model and effort in a
  form Orca accepts.
- Start looks for sibling answers from the day before the last session, because GitHub counts days in UTC. The preferences
  and the settings beside them are found in `$CLAUDE_CONFIG_DIR`, and a missing marker is confirmed in the file itself,
  because Claude Code hides it.
- Start reads what a colleague pushed before it takes it in. If that changes or adds something a Git hook, an install,
  a restore or an added step runs, it says so and waits for a yes. Before, a changed hook ran
  during the pull itself. It does not print what is in files that may hold secrets, such as a committed `.env`.
- Urgent fixes: plan and memory updates stay on the working branch, an order such as "just push
  it" does not approve a commit the owner has not seen, and undoing a release says which earlier
  problem comes back. While users are affected, another agent reviews the fix at once instead of
  waiting for a slow or rate-limited reviewer, and the fix is reviewed again after the release.
- The ask-first default names what fits any project: what users or the public will notice, and
  anything that spends money, contacts people, publishes or deletes. It now also covers what
  cannot be undone.

## [1.0.3] - 2026-12-23

### Fixed

- Check reads whether Dependabot alerts are on without admin access, reports branch rules the
  GitHub plan does not include as missing, and flags an Orca setup script that cannot run by
  reading it, not running it.

## [1.0.2] - 2026-12-22

### Changed

- Release: ask once to merge the exact head and publish the version, instead of
  asking for the merge and the publication separately.
- Start mentions an update only when a newer Pitcrew release is out, with the release
  link and the command for your installer. The skill now carries its version.
- The README shows how to turn on auto-update for the Claude Code plugin.
- Toolbox: skills.sh audits are looked up by repository and skill name, not version, and
  merging a workflow change needs the `workflow` scope on `gh`'s token.
- Orca guidance, checked through Orca 1.4.318: agents load the guide that ships with their
  Orca first, and `orca.md` keeps our rules and one list of known Orca problems. Follow-up work
  continues a finished worker, `orca agent models` lists the models, tasks say when to wait for
  CI, and Antigravity workers report with a one-line message and a report path.
- Maintainer sessions open an issue for a rule change or major change only when the decision
  has to wait, needs evidence or would gain from public input.
- `AGENTS.md` keeps the maintainer's release and merge steps in one section and sends
  contributors' agents to `CONTRIBUTING.md`.
- The README's status links to the latest release instead of naming a version.
- CI's skill scan warns only about critical findings that have not been reviewed.
- The routing requests can be written in skill-creator's `evals.json` format.
- Commands that failed or did nothing without a terminal are corrected: installing and updating
  through `gh skill`, and opening the release pull request. Reading branch rules covers every
  page, and the verified-commits note says GitHub checks the committer, not the author.
- Clearer limits on tracing a change, one list of plan locations, and a pinned update command.
- CI uses `actions/checkout` 7.0.1 and `actions/setup-node` 7.2.0.

### Security

- In a public repository, End session keeps machine names, private paths, unannounced plans,
  private reasons and candid remarks out of the handoff, and gives the owner's decisions in
  neutral words with the same scope. Work it cannot describe safely is put on hold until the
  owner is asked. Every push checks who can read the repository and looks for private details in
  its commits. Without a clear answer the repository is treated as public.
- In a public repository, `AGENTS.md` leaves out the owner's machines and the local paths of
  sibling repositories. Machine details go in the person's own instructions.
- In a private repository, End session leaves out remarks about a person that the owner's
  instruction does not need.

## [1.0.1] - 2026-12-21

### Changed

- Orca guidance: name a worker's report differently from its brief by more than letter case,
  since Windows and macOS file names usually ignore case.
- The overview and session diagrams show Start reminding you to update instead of updating.

### Fixed

- The new-issue page lists the private security report once: GitHub adds its own entry.

### Security

- Start no longer updates Pitcrew. It reminds you to update through your installer.
  Agents install or update a skill only when asked, after showing its audits.
  Start still restores the skills a project pins in its lock file, without audits.
- Agents check a `.env` file by its key names only, never by reading its values.
- Start lists issues and pull requests by title and acts on their text only after
  the owner picks one.
- `archify` is optional and installed only at the owner's request.

## [1.0.0] - 2026-12-21

### Added

- Pitcrew routines for setting up a repository, handing work between sessions,
  checking changes and releasing with the owner's approval.
- Claude Code and Codex plugins for the same skill.
- Routing cases and an offline trial that compares a skill with a patched
  variant and a baseline without the skill.
- Public contribution forms, automated checks and release notes from this file.

[Unreleased]: https://github.com/atsolute/pitcrew/compare/v1.2.0...dev
[1.2.0]: https://github.com/atsolute/pitcrew/compare/v1.1.2...v1.2.0
[1.1.2]: https://github.com/atsolute/pitcrew/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/atsolute/pitcrew/compare/v1.0.3...v1.1.1
[1.1.0]: https://github.com/atsolute/pitcrew/compare/v1.0.3...v1.1.0
[1.0.3]: https://github.com/atsolute/pitcrew/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/atsolute/pitcrew/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/atsolute/pitcrew/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/atsolute/pitcrew/releases/tag/v1.0.0
