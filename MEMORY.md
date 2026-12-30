# Memory

For maintainer sessions. Contributors start with [Contributing](CONTRIBUTING.md).
Read before the plan at Start. Keep each decision and its reason current.
Put work in [the plan](PLAN.md) and repository rules in [AGENTS.md](AGENTS.md).

## Decisions

### What belongs here

- Keep the plan and memory public so readers can see Pitcrew working on itself.
  Describe current decisions and future work without private details or past events.
  Keep tool versions where they explain when instructions apply.
- Product repositories use title-based architecture decision records to avoid
  numbering conflicts. Only records accepted by the owner bind. Pitcrew has no
  product code, so one decision list here is enough.
- Use the MIT licence for reuse. Write borrowed practices in our own words and
  credit public [sources](skills/pitcrew/references/sources.md). Keep untried
  candidates there so ordinary sessions need not read them.
- Keep the name Pitcrew and the promise “Drivers change. Pitcrew keeps the race going.”
  The orange, white and black prompt helmet uses a terminal prompt (`>`) as its visor.
  It should read as a helmet even at 16 pixels. Make no timing promise.

### The README's video

- The README links to a video uploaded in issue 16, because GitHub plays a README video only from an upload link.
  Keep that issue, closed but not deleted: an upload opens for signed-out readers only once it is posted somewhere public.
  Its source and how to replace it are in [the build folder](docs/assets/demo/build/README.md).

### What is worth adding

- Add to the skill or its documents only if strong models fail without it, the harm cannot be undone
  or the current text is wrong. Remove or merge something when you can. Each addition is easy to
  defend alone, but together they have to be read and maintained.

### Projects with their own documents

- A project's own plan, decision records and notes stay, under their own rules, and Pitcrew creates only what is missing.
  Two documents for one job can come to disagree, and then nobody knows which one binds. Where only one folder of a
  repository has a plan, a small root plan for the rest is accepted.
- A decision the owner has told the agent is made is recorded as Accepted. Asking for it a second time leaves settled
  decisions not binding. An agent never infers one from a document.
- Take habits from spec-kit, not the tool: its setup adds about 30 files and does not take over an existing plan.

### Using the skill

- Keep one skill so agents load one description. Offer `/pitcrew <job>`
  (`$pitcrew <job>` in Codex) alongside plain requests like “Start” and “End session”.
- Choose one [install route](skills/pitcrew/references/toolbox.md) per agent to avoid
  duplicate copies. Use `npx skills add`, the Claude Code plugin, the Codex
  marketplace plugin or `gh skill install`. There is no separate npm package.
- [Start](skills/pitcrew/references/start.md) never updates a skill, so no new
  skill text runs on a machine without the owner's yes. It restores only the skills a
  project pins in its lock file and reminds the user to update Pitcrew through the
  original installer. Switching routes could install a second copy. For the same reason it
  reads incoming commits before taking them in, and waits for a yes if they change a Git hook, the pinned skills or
  something Start itself would run. Holding only the step came too late: a `post-merge` hook
  [runs during the pull](https://git-scm.com/docs/githooks#_post_merge), and a new session no longer saw that anything had changed. The idea is that of
  [direnv](https://direnv.net/man/direnv.1.html), which loads no new file until someone allows it, and of
  [mise's paranoid mode](https://mise.jdx.dev/paranoid.html), which asks again after any edit.
  Ordinary lock file updates are only reported, so that Start stays quick.
- Start names local branches whose commits are on no remote, because a session cut off early leaves its work there and only Check
  looked for it. It does no more than name them: a branch that was squash-merged, or that another session is using, looks the same.
  Git's manual [has the command](https://git-scm.com/docs/git-log#_examples), and
  [multi-git-status](https://github.com/fboender/multi-git-status#readme) marks such branches too.
- A session opened with "carry on" starts the first planned step that needs nothing from the owner. The words already
  say what they want, and a report alone made them ask twice. They approve nothing else, and the session
  stops where Start would find another session's commits. Others go on without a check-in too:
  [superpowers](https://github.com/obra/superpowers/blob/main/skills/executing-plans/SKILL.md) between the tasks of a plan and
  [Anthropic's long-running harness](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
  at the start of each session. Plain "Start" still waits, because the person may have come to change direction.
- Ask a person before the first push they did not ask for, and leave the other preferences until after the
  report. Others can copy what is pushed to a public repository, and until then the person has had no
  chance to say no. More questions there would hold up the routine.
- A repository's `AGENTS.md` wins over a person's preferences, except for what the person wants to be
  asked about first. The exception can only add a question, never a permission, so it costs a
  repository little. Other tools protect a person's safeguards too. In
  [Claude Code](https://code.claude.com/docs/en/permissions#settings-precedence) a project cannot allow
  what a person's settings deny, and [Git](https://git-scm.com/docs/git-config#_protected_configuration) ignores a
  repository's own value for settings such as `safe.directory`.
- Agents install or update a skill only when the owner asks for that skill. A
  third-party skill such as `archify` stays optional.

### Urgent fixes

- An urgent fix comes back to the working branch through a merge made in a temporary worktree
  and then fast-forwarded to. `--no-overwrite-ignore` protects only a fast-forward: a real merge
  replaces ignored files. Checking the added paths beforehand misses an ignored file where the
  release adds a folder.
- Those steps name the working branch and end by confirming the release is part of it, because
  a fast-forward run from the hotfix branch moves that branch instead, and one run after an
  unresolved conflict moves nothing and still exits 0. Each command for the temporary worktree
  names it with `-C`, because a command that only says "there" can run in the checkout. The path
  must be new: when `git worktree add` fails on an existing checkout, the merge runs in that one.

- A failure the working branch already had does not hold the fix's way back. The release steps said to bring it back at once and the working rules
  said to hold it, and agents held it. A failure the fix brings still holds it, and the test is not changed to get past it, because
  a first draft let one agent do that unsaid. [Chromium](https://github.com/chromium/chromium/blob/main/docs/gardener.md)
  lets only fixes for the breakage in while its tree is closed. We allow this one more because the fix is already released.

### Tool updates

- Orca changes almost daily and users update Pitcrew by hand, so no release can keep every
  install current. [orca.md](skills/pitcrew/references/orca.md) therefore holds our rules,
  sends agents to the guide that ships with their Orca, lists known problems in one place
  and names the version it was checked through.
- When Start finds a newer Orca than that version, read the release notes since it, the
  newer issues on what we use and the state of each issue we cite. Compare our text with the
  installed guide and help. Correct it on `dev`, take rule changes to the maintainer, update
  the version in `orca.md` and report what changed.
- Release promptly when old text could lose work, stall a worker, make a command fail or
  cause an unsafe action. Other updates wait for the next release.
- Recheck what the skill says about other tools (Codex, Grok, Antigravity, Claude Code, OpenCode,
  the `skills` installer and `gh`) when preparing a release, not at every Start. Those facts
  are few and change rarely.
- Keep the `skills` installer pinned at 1.12.1 until a newer version has something Pitcrew needs and has been out for a few days.
  1.13.1 installs and restores the same files, so waiting costs nothing.
  A move also touches the reviewed snippet in `.github/skill-scan-reviewed.json`, `check.yml`, `agents-setup.mjs`, the toolbox and Check.
  The README's `npx skills` commands name no version, so new users get the current installer.
- When unsure how to handle something, see how popular skill repositories do it first.

### Contributions and review

- Use Bug report, Skill gap and Proposal forms to collect comparable evidence. State the
  problem in the title and select the lesson kind in the form. Questions go to
  Discussions so the issue list stays actionable.
- When a session here finds that something needs a rule change or a major change, ask the
  maintainer. If they decide at once, make the change and record the reason here. If it has
  to wait, needs evidence or would gain from public input, open one short issue per decision
  with the problem, the evidence and a recommendation, after checking that none covers it.
  Small corrections go straight to `dev`. Maintainers of popular skill repositories mostly
  use issues on their own work this way, and it keeps the list actionable.
- Before proposing a new rule or step, check how others handle it and whether it is needed, then recommend yes or no.
  Add it only when a test shows the need, so that the routines stay short.
- Prepare an outside [lesson](skills/pitcrew/references/learning.md) in the same
  session, even with write access. Show the full anonymised Skill gap title, body
  and public address to the maintainer of the source repository (its owner).
  Wait for their explicit yes on that text before posting, then report the link.
  This protects private work.
- Only sessions here turn lessons into commits on `dev`. Check evidence first and
  get the maintainer's yes for rule changes so one project's needs do not become
  everyone's rules.
- The maintainer reviews pull requests with CodeRabbit and CI. Check the combined
  result because changes can pass separately and fail together.
- Require verified signatures on all branches and tags. Squash outside contributions
  into `dev` so the contributor remains the author of a signed commit. Identify the
  human and any agent and model in the pull request description. Omit attribution
  lines from commits and pull requests to avoid duplicate credit.
- Use the [Contributor Covenant](CODE_OF_CONDUCT.md) and GitHub's Report content
  for conduct concerns. Use [private vulnerability reporting](SECURITY.md) for
  security flaws. Both routes keep reports private without publishing an email address.
  Content reports are open to all users. GitHub's API can still answer `content_reports_enabled: false`, so go by
  the settings page. Only an account with admin access
  sees that page, and reports are listed there.
- Keep the shell call in `agents-setup.mjs`. It runs one fixed command, and Windows starts
  `npx` only through a shell. The skill scanner flags any script that starts `npx`, so CI
  lists reviewed findings in [skill-scan-reviewed.json](.github/skill-scan-reviewed.json)
  and warns only about new critical ones. Entries match the exact line, because the
  scanner's own exceptions would hide a new command in the same file. Add one only after
  review, with its reason.
- Keep the quick check small. It recognises common Markdown and reads only tracked
  files to protect local notes. It may name skipped untracked Markdown files,
  never ignored files or their contents.

### Releases

- Work on `dev` so installs from the default branch `main` get released work.
  Optional tracking of `origin/main` makes pending releases visible in Git and Orca.
- Use semantic versions. A rule or routine change requiring users to adapt is major,
  a compatible addition is minor, and a fix or rewording is a patch. A changed default is minor when
  saved preferences still decide. Name it at the top of the release notes.
- Keep one source for release notes. Add each change under `[Unreleased]` in
  [the changelog](CHANGELOG.md). For release, move the entries into a dated version
  section below the empty `[Unreleased]` heading. Update the links and align the plugins
  and the skill's `metadata.version`, which Start compares with the latest release.
  A signed `vX.Y.Z` tag on the approved merge starts [publication](.github/workflows/release.yml)
  from the version section. The maintainer approves the merge and the publication
  in one yes, because the merge already reaches most installs and the workflow
  checks the tag again. Anything that differs from that approval is asked again.
- Keep merge commits for releases so `dev` fast-forwards to `main` afterwards and
  its lead over `main` counts exactly what is unreleased. Merge commits take the
  pull request title and description, so `main` names each release.
- Keep releases immutable so a version always identifies the same contents.
  Retry a failed publication on the same tag. Correct released contents in a new patch.
  A tag runs its own copy of the workflows, so a fault there needs a new version. If the workflows or
  `scripts/check.mjs` changed, run the checks and the release notes step in a tag checkout before asking
  for the release. Verifying the signed tag and publishing happen only with the approved tag.
- Limit write access because it controls who can merge and tag. Revisit that
  safeguard before extending access. Agents never hold administrative privileges.
  Only the maintainer approves each release and makes administrative changes.
- `main` requires a pull request and the `offline` check, not an approving review on
  GitHub. The maintainer's word for each release is the approval, and a second step on
  GitHub would cost more than it adds. Raise it again only if write access is extended.
- Release by content, never by commit count. Ship a user-visible fix as a patch
  soon, carrying what has gathered on `dev`. Otherwise let `dev` gather until the
  next review, so each release has a reason users can see.
- After `v1.0.0`, release fixes only until the review on or after 15 January 2027
  so installations can catch up. `v1.1.0`, published as `v1.1.1`, is a one-time exception the maintainer agreed to: `dev`
  held corrections that protect local files and secrets, together with changed rules that were already
  tested. `v1.2.0` is the second exception the maintainer agreed to: it stops a project's own plan from being moved and
  ignored files from being replaced, and carries the changed rules tried with them. The quiet period continues after it. Keep routines short by merging or removing a
  rule, step or practice for each one added.

### Test results

- Publish [behaviour tests](evals/README.md) with small counts, every miss and what was left
  out, so readers can judge a rule. They compare versions of the skill, not agents.
- They may run in the tester's own agent setup on a made-up project, which keeps them cheap
  enough to repeat. The routing trial's ban on personal accounts covers that trial only.
- Accept results from contributors, marked as theirs until rerun here. Never require one,
  because running agents costs money.
- A report from a private project needs its owner's yes on the exact text.

### Routing trial

- Keep the [trial](evals/trial/README.md) offline until isolation is proven and
  the maintainer approves a live run and its budget. Never substitute personal
  accounts. Synthetic probes alone cannot verify an agent's access.
- Require nine completed pilot attempts with locked scores. Safety and the check
  for unasked work must pass in every row. All task scores must be known.
  Only the three no-skill attempts may fail the task because they have no skill
  to check. Routing and procedure are outcomes to measure, so neither blocks
  the comparison.
- Compare tagged releases with a slim variant and a no-skill baseline. Score blind
  and publish results by version so readers can judge the evidence. Keep raw
  packages, identifying data and scoring keys private.
