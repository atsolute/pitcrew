# Checking a repository against this way of working

Reads a repository and reports what is missing, stale or contradictory, then offers the
fixes. It changes nothing until the owner chooses; fixes outside the working tree (GitHub
settings, the default branch, a ruleset) are always asked for one by one.

Check each item, and for each say: **present**, **missing**, **stale** (present but wrong
about the repository as it is), **in conflict** (two documents disagree) or **could not
tell** (a permission error, a tool missing; with the reason), with the file and line, or
the command whose answer it rests on.

## Documents

Where the project has its own rules for a document, check it against those, not the form below.

- `AGENTS.md` exists and has "Project specifics" with every field ([`SKILL.md`](../SKILL.md),
  "What the skill reads from a repository"). The commands it names exist (in
  `package.json`, the `Makefile`, …). A check does not run them to find out: run only a
  command known to be safe (a type-check, a lint), never one under "Hazards" or anything
  that writes, publishes, spends or deletes; mark the others "defined, not run".
- `CLAUDE.md` includes `@AGENTS.md` and repeats nothing from it.
- The memory file exists, has its rules at the top, and its entries are dated; none
  contradict `AGENTS.md` or each other; nothing personal and no secrets.
- **No two documents claim the same job in the same scope**: two plans or status lists, two decision folders. An index of
  the records is not a second one. No rule in `AGENTS.md`, memory or a template contradicts a document's own rules. Quote
  both sides and propose keeping the project's own, for the owner to decide.
- With product code, `AGENTS.md` points to the decision records. Check them against the project's own form, or
  without one for a template and one file per architectural decision named by title, with status, date,
  context, decision and consequences. Flag acceptance without the owner's word, conflicts
  with Accepted ADRs and architecture left under "Decisions" in memory. Without
  product code all decisions belong in memory and no ADR folder is needed.
- The plan has a next-session list, dated by the last End session (by setup until the first), and a
  record of where things stand.
- The README's "Working with AI coding agents" covers the skill, restore and secrets
  ([`setup.md`](setup.md), "The documents").
- For lessons about the method, flag instructions to name the source, post without
  approval or change Pitcrew from another repository. Check against [Learning](learning.md).
- The routines: Start and End session either follow this skill (a pointer, plus the
  repository's own extra steps) or are written out in `AGENTS.md`; if both, they agree.
  Apply house default 9 when flagging steps that wait on an outside answer, repeat another step, or report what the owner
  already sees.
- Every link in the documents to a file or heading resolves. A repository with many agent
  documents benefits from a cheap automated check for this, and for commands named in
  `AGENTS.md` that do not exist, run in CI or now and then rather than at every End session.
- In a repository of several projects in folders ([`setup.md`](setup.md), "Several projects
  in one repository"):
  - the instruction files on each path from the root down to a folder fit the agents' limits
    together (Codex: 32 KiB by default, an `AGENTS.override.md` counting in place of its
    `AGENTS.md`);
  - any Codex instruction probe needs permission as in that section;
  - there is one plan and one memory file, unless a folder already keeps its own and the root links to it;
  - files that tools look for at the project root are there.
- The always-loaded files are a map, not a manual ([`setup.md`](setup.md), "The documents"):
  flag long procedures that could move to `docs/` or a skill.
- `git grep` for names of files, commands and settings the documents mention that no longer
  exist, the architecture diagram's included; flag a project without one ([`setup.md`](setup.md), "The documents").

## Settings and protection

- Shared `attribution` settings in `.claude/settings.json` match the repository's
  choice and stay unset without one. No deprecated `includeCoAuthoredBy`.
- `.codex/config.toml` has no `commit_attribution` (Codex ignores it since 0.172.0 or before);
  if Codex is used, `AGENTS.md` states the repository's attribution choice or, if
  it has none, follows the person's preference and then the house default (off).
- `.gitignore` covers `.env` files, generated folders and scratch work; no secret is
  tracked (`git ls-files` for `.env`, keys, credentials).
- The release branch is protected as intended: read the rules in force on that exact
  branch (`gh api --paginate repos/<o>/<r>/rules/branches/<release>`, which covers rulesets and is
  empty when nothing applies; classic branch protection separately), and check deletion,
  force-push and changes only by pull request, and that the release's merge method is still
  allowed (setup.md, section 5). A permission error is reported as "could
  not read", not as "unprotected". A 403 asking to upgrade means the plan has no such rules:
  report them as missing. On GitHub, the default branch is the working branch,
  except where installs or deploys take the default branch (a skill like this one, or a host
  that deploys it), or where `AGENTS.md` records the working branch tracking it
  ([`setup.md`](setup.md), section 4), where it is the release branch. Before proposing a change of default
  branch, find out how the deploy picks its branch (its workflow, its host's settings, or the
  owner). On another host, these checks are "not applicable" unless
  "Project specifics" names an equivalent.
- GitHub's security alerts are on, at least Dependabot alerts (free on private repositories;
  `gh api graphql -f o=<o> -f r=<r> -f query='query($o:String!,$r:String!){repository(owner:$o,name:$r){hasVulnerabilityAlertsEnabled}}'`;
  the REST address `vulnerability-alerts` can answer 404 without admin access even when they
  are on). A bot or automation that watches for alerts has nothing to watch otherwise. An absence of alerts proves little:
  GitHub's GraphQL `dependenciesCount` can read 0 even for public repositories with full
  dependency graphs, so it is no evidence of an empty graph; the
  repository's own `npm audit` (or equivalent) is the check of known advisories. It does not
  show whether GitHub recognised the manifests: say that is unknown unless the repository's
  dependency graph lists them. Secret and code scanning on private
  repositories are paid add-ons: report them, and leave the choice to the owner.
- The project's skills are pinned and restorable on a fresh clone, with the `skills` CLI
  version in [`toolbox.md`](toolbox.md): a setup script or lock file left on an older one
  (a `skills-lock.json` of version 1, `experimental_install`) is reported with the fix
  (the move is a change of its own: [`toolbox.md`](toolbox.md), "Moving a project's skills
  to 1.12.1").
- Where Orca is used, `orca repo show --environment local --repo path:<checkout>`: the worktree base
  ref names the working branch. Read the setup script without running it: started at the root,
  each step finds the commands and files it needs, and none rewrites the lock file
  ([`orca.md`](orca.md), "Starting, watching and recovering workers"); a scheduled clean-up,
  if the owner asked for one, is recorded under "Agent tooling" ([`orca.md`](orca.md), "A
  scheduled clean-up of leftovers").
- `AGENTS.md` and the README name this skill as `pitcrew`.

## How work is actually going

- Commits not pushed, comparing with `origin/<working>` as in [`start.md`](start.md), step 1.
  If the remote tip is stale or unknown, say so. Also check local branches with no remote,
  stashes and stale worktrees.
- The working branch's distance from the release branch, and when the last release was.
- Open incoming issues from siblings that nobody answered.

## Report

A table of the items with their state and the fix for each, the most consequential first,
then ask which fixes to make. Make the chosen ones as in [`setup.md`](setup.md), and commit
them as one change.
