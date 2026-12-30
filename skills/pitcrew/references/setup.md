# Setting up a repository for this way of working

Gives a repository the documents, settings and branch protection the routines rely on.
It works on a new repository and on an existing one; on an existing one it **adds and
merges, never overwrites**: read each document first and keep what is already there.

Ask before anything outside the working tree: creating or renaming branches on GitHub,
changing the default branch, applying a ruleset, editing settings in the owner's home
folder.

## Contents

1. Learn the repository before asking anything
2. The documents
3. Agent settings
4. Branches
5. Protecting the release branch
6. The project's skills
7. Several projects in one repository (and joining two repositories into one)
8. Commit, and report

## 1. Learn the repository before asking anything

Read what is there: the README, any existing agent documents, the build files
(`package.json`, `Makefile`, `pyproject.toml`, `Cargo.toml`, …), CI workflows, branches,
commits, remotes and neighbouring folders. **With no commit or no remote, do local setup
only.** Defer host queries, creating or attaching a remote, remote branches, protection
and pushes. Otherwise on GitHub check the default branch and who can read it (`gh repo view <owner>/<repo> --json defaultBranchRef,visibility`;
without a clear answer of private, treat it as public) and open issues. Before editing, select the working branch as in section 4 and re-read
its instructions and build files. Before its first commit, check which identity
git will use there ([`machine.md`](machine.md), step 2): with no remote, a rule that picks
the identity by remote does not apply.

**Find the repository's structure first**, because it decides how "Project specifics" and the
documents are laid out:

- **one project**;
- **several projects in folders of this repository** (their own build files, such as a
  `package.json` in `site/` and in `app/`), laid out as in section 7;
- **one of several sibling repositories**: checkouts next to this one that it describes,
  depends on or shares an owner with, recorded under "Sibling repositories".

Read it from this repository's tree. Open files in a neighbouring folder only after the
owner confirms it is a sibling. If it is not clear, confirm it with the
owner in one plain question ("Is `../site` a separate project that this one talks to, or should
they live in one repository?") before anything else.

Ask once whether a related repository lives elsewhere. Record the host and repository
name for each remote and sibling. Unless this repository is confirmed private, leave a private
sibling and its prefix out of `AGENTS.md`; that entry goes in the person's own instructions.

**Then find what already does each job**, before creating any document: the plan and its status, decisions, open
questions, rules, lasting instructions and lessons. Names differ (`docs/roadmap.md`, `docs/adr/`, a wiki), so list the
tracked documents and follow the README's links. Read the ones that plan, decide or instruct for the rules they
set: where to start, what to update when, statuses, numbering, template.

- **Each keeps its place, name and rules.** Link it under "Documents" with the rule to follow there. If you cannot
  open one, say so rather than replace it.
- **The next session starts where the project says.** Only if its plan has no place for that, add a short
  section that points to the plan's items without repeating their text or status.
- **Write no rule into `AGENTS.md` that contradicts theirs.** Where a decision is recorded only once settled, there
  is no Proposed record: an open one goes where the project keeps open questions.

From these, fill in as much of "Project specifics" as possible. Then ask the owner only for what is left, one question at a time (typically: who
may ask for a release, the hazards, the machines in a private repository, the siblings and their issue prefixes,
whether Orca is used).

## 2. The documents

Create every document below, small projects included, unless the project already had one for that job before Setup (section 1).
`AGENTS.md` and `CLAUDE.md` always exist. Templates are in `assets/templates/`. Fill in known facts. Keep every "Project specifics"
field as in [`SKILL.md`](../SKILL.md), including "none" and visible placeholders.
Remove unused optional sections.

| File | What it is | Template |
|---|---|---|
| `AGENTS.md` | The rules, for people and every agent; holds "Project specifics" | `AGENTS.md` |
| `CLAUDE.md` | `@AGENTS.md`, plus only what is particular to Claude Code | `CLAUDE.md` |
| `MEMORY.md` | The owner's standing instructions, decisions and lessons, shared by every agent and machine | `MEMORY.md` |
| The plan | What is done, what is next, the next-session list | `PLAN.md` |
| `README.md` | What the project is and how to run it; leave an existing one, and add a section "Working with AI coding agents" | (none) |
| An architecture diagram, one per project, in its `docs/` | Its parts, outside services and data, drawn from the code (`archify` if the owner has installed it, [Toolbox](toolbox.md)); a rule in the `AGENTS.md` its agents read to redraw it when a box or arrow changes. Check that each diagram exists | (none) |

**With product code and no place for decisions yet**, create `docs/decisions/` at the root and point to it from
`AGENTS.md`. Save this architecture decision record (ADR) template as
`docs/decisions/template.md`:

```markdown
# <Title>

Status: Proposed
Date: <YYYY-MM-DD>

## Context
<What needs deciding and why?>

## Decision
<What do we propose?>

## Consequences
<What improves and what does it cost?>
```

Use one file per decision, named by title (`use-postgres-for-orders.md`). Parallel
sessions can pick the same next number. Agents write **Proposed**, or **Accepted** when the
owner has told them the decision is made (in the owner's words, never inferred from a document). Only the owner can accept an ADR and only **Accepted** records bind. Stop and ask the owner if a task
conflicts with one.

When adding that folder, show the owner which architectural decisions would move from `MEMORY.md`
and the proposed records. Wait for the owner's approval before moving them. Preserve reasons and
dates, confirm status with the owner and update links in the same commit. Keep only
process decisions under "Decisions" in memory. **Without product code**, keep all
decisions there and omit the ADR folder and pointers.

Add missing `.gitignore` entries for `.env`, generated folders and scratch work.
Date the plan's first next-session list at setup. In the README section write:

> We use the pitcrew skill from `atsolute/pitcrew`.
> Restore the project's skills with `<command>`.
> Keep secrets out of chat.

If there are no project skills, say so in the second sentence.

Keep each fact in one place and point to it from the others: rules in `AGENTS.md`, work to
do in the plan, instructions and lessons in the memory file, how the project works in the
README and `docs/`.

**Keep the always-loaded files short.** `AGENTS.md` and `CLAUDE.md` are read at the start of
every session, so every line costs attention. Make them a map: the hard rules, "Project
specifics", and pointers into the documents. Procedures (how to deploy, how to add a
language, a long checklist) live in `docs/` or in a skill, loaded when the task needs them.
Write instructions so they can be checked ("the tests use stand-in servers, never the real
providers"), point at one good example in the code rather than describing a style, and
leave formatting to the formatter and linter. In a repository with clearly separate parts,
a short `AGENTS.md` inside a part may hold what only that part needs. The agents do not read
these files the same way ("Several projects in one repository" below), so keep the shared
rules at the root.

**Record one way to start the project** in "Start the project" (runtime, install,
configure, run, the quick checks), so a fresh session does not rediscover it. Where checking
a change the way a user meets it takes some finding, one tried example beside it is worth
adding: the starting data, the action, the result to look for, and how to reset.

**A dry run or test mode is recorded as safe** under "Hazards" only for what is known of
what it writes or contacts: read what it does, or try it on throwaway data with outside
access blocked, and record which paths that covered (a run that stops at sign-in cannot
reach the writes after it). The rest stays a hazard.

## 3. Agent settings

Settings are enforced by the tools; a sentence in a document depends on an agent
remembering it. A repository's settings apply to everyone who works in it, so they follow
the repository's choice (ask the owner), not one person's preferences; if the repository
already chose, keep its choice, in its settings and in its words alike. Where a house default
can be a setting, make it one in the repository's own files so it travels with the clone.
If the repository has no attribution policy, leave shared attribution settings unset.
Follow the person's preference, then the house default.

- **Claude Code**: if the repository wants attribution off, merge
  `assets/claude-settings.json` into `.claude/settings.json`
  (`"attribution": {"commit": "", "pr": "", "sessionUrl": false}` removes the co-author
  trailer, the pull request footer, and the session link that web and Remote Control sessions
  add, which `sessionUrl` keeps unless it is false; `includeCoAuthoredBy` is the deprecated
  older form).
- **Codex** has no such setting any more: `commit_attribution` is gone from its settings
  schema, and Codex 0.172.0 warns that it ignores it. Remove it
  where it is set. With a ChatGPT sign-in, Codex 0.180.0 follows the account's commit
  attribution setting instead: when it is on, Codex is told to add its trailer and a pull
  request line, and to ignore earlier instructions against them. Only the person can turn that off, in
  their account, so tell them when the repository wants attribution off. With an API key it is off.
- **Agents without such a setting** (Codex, Grok and Antigravity) still need the rule
  in words: keep one line in `AGENTS.md`'s commit rules.

Ask before setting sandbox or read restrictions ([`toolbox.md`](toolbox.md), "Agent
settings"). The shared Claude settings cover attribution only.

## 4. Branches

- **Once in section 1, before editing**, confirm the working branch (usually `dev`). Preserve local files.
  With no commits, use that branch for the first local commit and skip the rest of
  sections 4 and 5. With existing history, stop if the tree is dirty or a switch is unsafe.
  - With a remote, verify the working tip (`git ls-remote --heads origin refs/heads/<working>`)
    and fetch it if present (in a single-branch clone, first run
    `git remote set-branches origin '*'`, present or not, so that both branches can be compared).
    Stop on a failed lookup or fetch. If the remote has no
    working branch, verify the remote release tip before using it as a base.
  - Pass `--no-overwrite-ignore` to each `git switch`. Switch to the local working branch if
    present. If only the remote has it, use `git switch -c <working> --track origin/<working>`. If neither
    has it, create the local branch from the verified release tip (local without a remote).
  - If both working refs exist, apply the fast-forward checks in [Start, step 1](start.md).
  - Verify the branch and base. Without a remote, skip the remaining branch settings
    and section 5.
- Once the working branch exists on GitHub, follow [`check.md`](check.md), "Settings
  and protection" for default branch exceptions. Ask before changing the default
  (`gh repo edit <owner>/<repo> --default-branch <working>`).
- **Where the release branch is the default and the owner wants it**, the local working
  branch may track it, so `git status` and Orca show what waits for release, while pushes
  still go to the working branch: `git branch --set-upstream-to=origin/<release> <working>`,
  `git config push.default current`, `git config branch.<working>.pushRemote origin`; check
  with `git push --dry-run` and `git rev-parse --abbrev-ref '@{push}'`. Record it under
  "Branches" in `AGENTS.md`. A plain `git pull` then brings in the release branch: take
  another machine's work as in [Start, step 1](start.md).
- Where Orca is used, its base ref must name the working branch ([`orca.md`](orca.md),
  "Starting, watching and recovering workers").

## 5. Protecting the release branch

`assets/main-ruleset.json` holds the release branch to the house rules: no deletion, no
force-push, changes only through a pull request merged with a merge commit. It requires no approving
review and no resolved threads (a review is read by the release routine, not enforced by
GitHub); a repository that wants GitHub to block an unreviewed merge adds that, with the
owner's word. To require a
check to pass before a merge (a build or deploy job), add a `required_status_checks` rule
naming it. Before applying it, read what already holds the branch: the repository's merge
settings (`gh api repos/<owner>/<repo> --jq .allow_merge_commit` must be true), the rules
in force (`gh api --paginate repos/<owner>/<repo>/rules/branches/<release>`) and the rulesets
(`gh api --paginate repos/<owner>/<repo>/rulesets`). Those leave out classic branch protection: if
`gh api repos/<owner>/<repo>/branches/<release> --jq .protection.enabled` says `true`, read what it requires (`gh api repos/<owner>/<repo>/branches/<release>/protection`, which
needs an administrator) or ask the owner. If merge commits are off, or a rule in force
forbids them (linear history, a squash-only merge method), a release could not be merged:
change nothing and report the conflict. If a ruleset made for the release branch already
covers it, change that one (below) rather than adding a second; a ruleset on every branch
(such as "Verified commits only", below) stays as it is, since adding the release rules to it
would hold every branch to them. Apply it (ask first; the owner may prefer to do it
in GitHub's settings):

```
gh api repos/<owner>/<repo>/rulesets -X POST --input <ruleset file>
```

The bundled file is `assets/main-ruleset.json` in this skill, written for a release
branch called `main`: copy it to a scratch file and change `refs/heads/main` (and the name)
to the repository's own release branch before applying it. Afterwards, read the rules in
force on that branch to confirm (`gh api --paginate repos/<owner>/<repo>/rules/branches/<release>`).
Rulesets need a public repository or a paid plan for private ones; if GitHub refuses it,
say so and leave it to the owner. Record the ruleset's name in `AGENTS.md`.

**Verified commits only** (when the owner asks for it): a second ruleset on every branch
(`~ALL`) with `required_signatures`. A commit then needs a signature GitHub ties to the
account of its committer, so a commit under a committer email the person has not verified (a
work email on a personal account, say) is declined, while everyone with push access still
commits. It does not prove who the author is. A `commit_author_email_pattern` rule would
narrow it to named emails and shut out every other member: add one only if the owner asks
for exactly that.
Read the recent history first (`gh api "repos/<owner>/<repo>/commits?sha=<branch>&per_page=100"`,
`verification`) so no one who commits there now is shut out; merges made on GitHub are
signed by GitHub, and they pass.
Count the commits already unverified with the host's own verification over the full history
of each long-lived branch (GitHub's GraphQL `history { nodes { oid signature { state } } }`,
100 a page), not with a sample or local `git log %G?` (which reads SSH signatures only with
`gpg.ssh.allowedSignersFile` set, and knows nothing of the host's keys).
An issue reporting such a count says how it was counted.
Read the rules in force on the covered branches and who can bypass them.
If either cannot be read, report enforcement as unproven. Do not test by pushing.

**Changing a ruleset replaces it whole** (`PUT`): save the full answer of a `GET`, add to that,
put it back, and compare before and after, so nothing but the intended rule changed.

Turn on Dependabot alerts too (ask first; free on private repositories):
`gh api -X PUT repos/<owner>/<repo>/vulnerability-alerts`.

## 6. The project's skills

If the project uses agent skills, pin them so a fresh clone on any machine gets the same
ones: a `skills-lock.json` restored by a setup command (`assets/agents-setup.mjs` is a
generic one for Node projects: `"agents:setup": "node scripts/agents-setup.mjs"`), and the
command named in "Project specifics". For Pitcrew itself choose one route per agent
([Toolbox](toolbox.md)).

## 7. Several projects in one repository

Related projects can live either way, and both are supported: as **sibling repositories**
that talk through issues ("Project specifics", "Sibling repositories";
[`working-rules.md`](working-rules.md), "Issues between repositories"), or as **folders of one
repository**, as below. Siblings suit projects with separate owners, access or release
cadences; one repository suits projects that one person or team changes together.
Siblings coordinate by issues and never edit each other; folders of one repository are
worked on directly, together, with no issues between them.
The choice is made per project, by who owns and works on the related projects, not by a fixed
preference: if you neither own nor work in the related repositories, they stay siblings (read
them, never change them, and coordinate by issues); if you own and change them together, one
repository with folders may be simpler.

A repository that holds separate projects in folders (a website in `site/`, a product in
`<name>/`) keeps one set of shared documents and lets each folder add only its own rules:

- **At the root:** a short `AGENTS.md` with "Project specifics" and the rules every folder
  shares; `CLAUDE.md`; **one** `MEMORY.md`; **one** plan (a folder that already keeps its own keeps it, linked from the root), whose next-session list covers every
  folder, each item marked with its folder; the README as an index; the agent settings and
  the skills lock.
- **In each folder:** an `AGENTS.md` for that project's commands, hard rules and checks, a
  one-line `CLAUDE.md` (`@AGENTS.md`), and its own README and package files.
- **"Project specifics"** at the root lists each folder's checks and copies its hazards
  there, since Antigravity at the root misses folder instructions. Sessions start at the root;
  two sessions at once each use their own worktree.
- **Instruction limits.** The agents load these files differently:
  - Codex joins one instruction file per folder from the repository root down to its working
    folder, an `AGENTS.override.md` (even an empty one) in place of that folder's `AGENTS.md`, and
    stops adding them at `project_doc_max_bytes`, 32 KiB by default. So the files on each path
    from the root down must fit together, or the limit is raised in `.codex/config.toml`.
  - Antigravity loads rules from its workspace folder and its parents, never from
    subfolders below it.
  - Claude Code loads `CLAUDE.md` from the working folder and its parents at launch, and a
    subfolder's when it works there.

  Ask before the Codex probe, even during Check. It spends a request.
  With permission, check what each actually loads: start `codex exec` in each folder, with its input closed
  (`< /dev/null` in bash or zsh, `$null | codex exec …` in PowerShell, which has no `<`;
  otherwise it waits), and ask it to list the instruction files it received.
- **Tools that look for a file at the project root** (a design skill's `PRODUCT.md`, for
  example) need it at the root once sessions start there.

### Joining two repositories into one

Before proposing a join, compare who can read each repository and review the history
that would become visible, including deleted files. If more people would gain access
to private history, tell the owner who would see what and get explicit approval or
stop. Stop if access or the safety of sharing that history is unclear.

When joining two sibling repositories, consider these steps.

1. **Evaluate first, in throwaway clones** with their remotes removed: build the joined
   repository for real and run every project's checks in it, with each project's hazards
   in mind: removing the remotes isolates git only, not a database or a service the checks
   reach.
2. **Keep the repository with the workflows, secrets, ruleset and live deployment** as the
   base. Release the other first, so its release branch equals its working branch, and bring
   in anything committed to its working branch after that release before the merge
   (`git log <release>..origin/<working>`).
3. **Rewrite nothing.**
   - Move each tree into its folder with one `git mv` commit, then join the histories with
     `git merge --allow-unrelated-histories`.
   - Files that only work at the root stay there: GitHub runs workflows only from the root's
     `.github/workflows`, so the base's workflows stay put, with their working directories
     and paths changed to its folder; settings and ignore files are merged at the root.
   - Every old commit keeps its id, so links in documents and issues still work, and so do
     signatures and a deploy that compares the live commit.
   - Earlier history of a file is reached with `git log --follow`.
4. **A required check is never path-filtered.**
   - A workflow skipped by `paths:` leaves its check pending and blocks every pull request.
   - Keep the job always running, select its steps inside it, and limit what it publishes
     to its own folder.
   - Give every project its own required check: the joined repository keeps the base's check,
     which tests only the base's project. A workflow of its own keeps an edit to it from
     triggering the other's deploy.
   - Decide whether a project's steps run by comparing with the release branch, not with the
     push before: otherwise a documents-only push turns a failing project green.
   - Prove it on a scratch branch before requiring it: green, red for a broken test, still red
     after a documents-only push, green with the steps skipped.
5. **Merge the documents rule by rule.**
   - Shared rules go to the root, project rules to their folders.
   - The rules between siblings retire; keep what the old ones cared about ("a claim waits
     for a release" becomes a check within one pull request).
   - Afterwards, check mechanically that every old bullet and paragraph landed somewhere.
6. **Afterwards:**
   - transfer the open issues;
   - archive the old repository, do not delete it (its pull requests cannot be moved);
   - point the bots and automations at the one repository;
   - move each machine's checkout and the agents' local memory.

## 8. Commit, and report

Commit the checked documents and settings together on the working branch. For local
setup (section 1), report the push as pending. Otherwise follow [Commits](working-rules.md#commits).
Ask before creating the working branch on the remote. Report what was created or merged,
what was asked of the owner, placeholders and deferred steps. Put the deferred steps in the next-session
list too. If the remote has no release branch, one of them is to agree with the owner which commit it starts from.
