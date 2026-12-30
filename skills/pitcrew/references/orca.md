# Orca workers

Orca runs AI coding agents as workers, each in a chat or a terminal and usually its own git
worktree, under a coordinating session. Read this only where "Project specifics" says Orca is
used.

**Load Orca's own guide before starting a worker**: `orca skills get orchestration`, then
`--reference references/<file>.md` for the part a step needs (`recovery-and-cleanup`,
`worker-teardown`, `parallel-start`), and a command's `--help` before an unfamiliar flag. It
matches the installed version. This file adds the method's own rules, what that guide leaves
out and [known Orca problems](#known-orca-problems).

**Checked through Orca 1.4.327** (guide, help, release notes, cited issues and the installed
build). If `orca --version` differs, details here may not fit. Where the two differ on how a
command behaves, the installed guide and help win. Our rules on worker agents, owner decisions,
checking claims and cleanup hold on every version.

## Contents

- When work goes to a worker
- Choosing the agent and the model
- Writing the task
- Starting, watching and recovering workers
- Checking what a worker reports
- Finishing: worktrees and release
- A whole-repository review
- A scheduled clean-up of leftovers
- The Orca bot
- Known Orca problems

## When work goes to a worker

**Heavy work goes to workers without asking first** (a house default): a build in several
parts, research across many sources, a review or audit of many files, long edits, long
check runs, long browser runs. **The coordinator keeps** coordination, small jobs, checking
what workers report, and steps that need this machine or the owner (a key, a phone, a
screen reader). Say in the report which workers ran and what each did.

Keys and secrets never go into a worker's worktree; work that needs one stays with the
coordinator.

## Choosing the agent and the model

Workers are **the agents the person allows** ([onboarding](onboarding.md), question 6). "Agent tooling"
can narrow that, never widen it. If neither names any, use any agent Orca can start here. An agent that is not
allowed stays out under another agent's name too: Antigravity also offers `claude-*` models.

**Choose by how hard the work is and the tools it needs**, not by habit, and share it among the
agents allowed. Hard work and research get a strong model at high effort, simple jobs a small or fast
one. Pass `--model` and `--effort`, and **name a fallback for each task**, also an allowed agent.
Give the agent with the smallest quota its work first. For browser checks have the coordinator start
any servers or use an agent known to start them on that machine.

**Read the current model names; do not trust a list in a document.** They change with every
update. `orca agent models --environment local --agent <agent>` lists the ids
to pass with `--model`, beside any display name. In an Orca terminal it reads the computer
where that workspace's agents run: for another workspace add `--worktree <selector>`, and for a worker on
another server ask that one (`--environment <server>`).

An Antigravity id ending `-<level>` already names its effort: pass no different `--effort` with it.
Start Antigravity workers on this machine: Orca prepares their trust for a
local child worktree, not over SSH. Codex's `ultra` effort starts sub-agents inside the worker;
`max` is the highest without them.

## Writing the task

Write the specification to a file (`--spec-file`), and in it:

- **Name the bounds** (the worktree and any other paths, accounts and commands allowed).
  Tell the worker to stop and report what is missing if it needs more. Never tell it to
  "search thoroughly" or give it authority over the machine.
- Give the purpose and exclusions, including decisions and measured workarounds to leave alone.
- **Where the result goes:** a long report as a file in the worker's worktree, not
  committed; the worker's `worker_done` carries only a short summary and the report's path.
  Copy it out before the worktree is removed, under a name that differs from the
  specification's by more than letter case: Windows and macOS file names usually ignore
  case, so a report saved as `REVIEW-A.md` replaces a brief named `review-a.md`. A worker that
  finished is `succeeded` even when it found faults; `failed` means it could not finish.
- **Give only limits the owner set or the tool enforces.** Check there is enough time or
  allowance for the work. Say whether to finish quickly or use it fully. Invent no countdown.
- **Report a broken environment** (a missing file, a failed credential, a tool that fails
  silently). Do not work around it or count it as a result.
- Read-only or not; whether to commit, and on which branch.
- **What success looks like and what must not change**, and the evidence to bring back for
  both (the new output parses, and the old one still matches a saved sample) (borrowed, not yet tried).
- **Separate workers' resources** (ports, databases, data, output folders, browser profiles,
  accounts). Give shared changes one owner or take turns.
  Name who edits shared files and reserve migration numbers where needed.
- **For dependent work**, agree who supplies what, with success and failure examples.
  Start dependent edits from the checked prerequisite commit. Independent tests can
  proceed meanwhile.
- **For an independent review**, give the change, the requirement and the limits, not your
  own diagnosis or expected verdict, nor the session's history; compare its findings with
  yours afterwards.
- Where the task needs dependencies, "Run `npm ci`" (or the equivalent) in a fresh worktree,
  so the lock file is not changed by an install; a review that only reads files needs none.
  **Check first what Orca brings into a new worktree**: the primary checkout's Worktree Shared
  Paths, `worktree.sharedDirectories` in `orca.yaml` (linked, a junction on Windows, so a
  write there reaches the primary checkout) and `.worktreeinclude` (copied, `.env` files
  among them). If a secret would come in, the work stays with the coordinator; an install
  never runs into a linked folder.
- **Where the worker should wait for CI or a review, say so.** Otherwise Orca tells it to
  send `worker_done` and name what is pending.
- For Antigravity: send `worker_done` with a one-line `--body`, and `--report-path <path>` when
  the task asked for a report file
  ([Known Orca problems](orca.md#known-orca-problems)).
- For Antigravity (and Codex in a terminal): wait for any background script to finish and end
  with `worker_done`.
- **On Windows, `orca` "not recognized" or "access denied" in a worker's sandboxed shell**
  before Orca itself answers means the sandbox cannot reach Orca, not a missing CLI. The worker asks
  through its agent's own approval prompt, never works around a refusal, and reports what it
  could not send.
- For research: every figure from the provider's or author's own page, marked unverified
  otherwise; say "not published" rather than guess; end with what could not be verified.
- **Keep guidance apart from text the worker is to copy word for word** (titles, headings,
  quoted items). Give the guidance on its own line or in a separate section.

## Starting, watching and recovering workers

```
orca orchestration worker-start --environment local --spec-file <file> --agent <agent> --model <id> --effort <level> --worktree new-child --base-branch origin/<working> --name <short-name> --task-title '<title>' --setup skip
```

- With `--repo` for another repository, include it in the worker's name. Orca lists
  that worktree under the coordinator's workspace.
- Record where the run lives and where each worker was placed. Use **`--environment local`** for
  every command on a local run, even when the shell selects a paired server, and the recorded
  selector for a run that lives on a paired server. A local run can also hold workers placed
  on a paired server with `--on <server>`: repeat it on `request-show` and on a retry there,
  never on mail.
- **Check the repository's own Orca settings once per machine**: `orca repo show --environment
  local --repo path:<checkout>` gives `worktreeBaseRef`, where a `new-child` worktree starts when no
  `--base-branch` is passed, and `hookSettings`, its setup script and whether new worktrees run it.
  Verify the checkout in the result before changing its base ref (`orca
  repo set-base-ref --environment local --repo path:<checkout> --ref refs/remotes/origin/<working>`).
  The base ref must name the working branch. If the setup script would rewrite the lock file
  (`npm install`, not `npm ci`), workers pass `--setup skip`.
- **A start whose turn was not observed** (the concise receipt still exits 0) may already
  have the brief. Do not resend or abandon it: let Orca wake you. If nothing comes, read it
  (`worker-show --dispatch <id> --full`, `worker-read --dispatch <id>`). An idle-looking
  screen is not proof the brief was lost. Send the task again only if the worker's own output
  shows it never arrived, with `--type handoff --delivery immediate`, so it neither sits
  unread as a status nor, for a worker on this machine, opens a second dispatch.
- **A start that failed or whose answer was lost** is not run again blind. Follow its receipt
  and Orca's `recovery-and-cleanup`. With a request id, `request-show --request <id>` says
  whether it took effect, though "absent" is not proof that nothing happened. Otherwise list
  the run's workers and worktrees before starting anything.
- **At a usage limit**, read the escalation and the worker's state before acting: Orca may
  already be set to continue it, at a known reset time or, where **Switch accounts
  automatically** is on (Codex and Antigravity, not Grok), on another saved account. To use the
  fallback agent instead, stop the worker, check that it and its helpers have stopped
  (`worker-show`), then `worker-start --task <task> --retry-of <dispatch> --agent <fallback>
  --model <id> --effort <level>`, which reuses its worktree. A replacement on the same
  exhausted account hits the same limit. **`worker-abandon` stops nothing**: the process may
  go on writing.
- A trust dialog for hooks (or any other permission prompt) in a worker is the owner's
  decision, not an agent's. Where the owner refused, `orca orchestration deny` refuses that
  one prompt with a reason and lets the worker carry on. Use `approve` only for a prompt the
  owner allowed. Never type into a worker's terminal to answer a prompt.
- **A worker's question** that only the owner can decide goes to the owner before you reply.
- **When the owner says stop**, use `worker-stop` on every worker, nested workers included.
  Check `worker-show` (treat `stop_unknown` as unresolved). Verify child processes and ports
  after interruptions ([End session, step 1](end-session.md)). Leave helpers the owner kept
  open alone. Report unfinished writes and anything still running.
- **A task handed to another worker** (after a usage limit, say) goes with its current
  scope, every later restriction included, not only the first specification, and only once
  the first worker has stopped writing. The last checked commit and what is still running
  are worth passing on too (borrowed, not yet tried). Always pass on the owner's approvals it
  relies on and which are used up, as [Working rules](working-rules.md#owners-facts-and-owners-decisions) say.
- **A worker's base**: without `--base-branch` Orca takes the project's saved base, else
  `origin/HEAD`, `origin/main` or `origin/master`, then a local `main` or `master`. That may be
  the release branch, and the parent workspace does not change it. So pass `--base-branch
  origin/<working>` (for an urgent fix's review, `origin/hotfix/<name>`), name the expected commit in the
  task, and have the worker confirm it with
  `git log -1` before work: if Orca could not fetch, it starts from the copy fetched earlier.
  On a mismatch the worker stops and reports. Push first only commits that are checked and
  ready (never unchecked work just to start a worker, such as a review of it). Otherwise name
  the commit in the task and have the worker fast-forward to it
  (`git merge --ff-only --no-overwrite-ignore <sha>`)
  and confirm with `git log -1`. An unpushed commit is reachable by its id only from a
  worktree of this same clone, so keep that worker on this machine. With **no remote**, pass
  the local working branch (`--base-branch <working>`). Where the remote is not named
  `origin`, use its name.
- **Follow-up work for a finished worker goes to that worker** with `send --to
  dispatch:<id>`, which continues it or reopens its conversation. It can also start fresh
  (`started_fresh` in the receipt), so restate the scope and every later limit in the message.
  Unrelated work and independent reviews get a new worker. Each follow-up is a new dispatch
  to release as well.

## Checking what a worker reports

**Check every claim at its source before recording or acting on it.** Review the work twice.
First check it covers exactly the brief, then check correctness. Verify figures, run the
test and read each changed line against the finding and the documents it affects.
Where quota allows, have a model from a different maker review each worker's change.
Otherwise use a fresh session and say the maker was the same. Name the reviewer's
maker and say what you verified and what remains unconfirmed.

**A read-only worker is worth checking for changes left behind**: note its commit and
`git status` when it starts, and compare them at the end, allowing for the commit the task
named and the files it was to write. This shows what is left, not every write it made.

**Verify corrections too.** Compare each correction with the evidence it cites.

A file a worker writes on Windows can come back with CRLF line endings while the files it
joins use LF; normalise it before merging or editing by pattern, or edits that match on line
ends miss.

- **Read a worker's branch with a three-dot diff** (`git diff <working>...<worker-branch>`
  from the coordinator's checkout). Use the worker's tip, since `HEAD` here belongs to the
  coordinator. A two-dot diff can make later coordinator commits look like worker reversions.
- **Do not trust a timing taken while other workers run.** Ask for paired, alternating
  runs and repeat them yourself on a quiet machine before acting. Check that both runs
  did the same work inside the part timed. Count failures separately and give the number
  of runs and their spread with the figure.

## Finishing: worktrees and release

- Integrate only checked commits from the worker's branch. For overlapping work, preview
  each merge against the current integration tip (`git merge-tree --write-tree HEAD <tip>`
  in the integration checkout). Fast-forward with `git merge --ff-only --no-overwrite-ignore <tip>`, and
  report a refusal over a local file instead of moving the file. Make a merge that cannot fast-forward in a temporary worktree and
  bring it back as in [An urgent fix](release.md#an-urgent-fix-to-production), steps 2 and 3, with the
  worker's tip as `<merge>`: in your checkout the merge replaces ignored files such as `.env`. Remove that
  worktree once the merge is in your checkout. If that fails, keep it and report its path.
  Resolve conflicts using the common ancestor and both edits.
  **Before pushing, test the combined result** even after a clean merge. Exercise both
  paths together. Test affected migrations on populated disposable data. Regenerate and
  verify shared outputs once from the checked result.
- List this session's workers from where the run lives: `orca orchestration worker-list
  --environment local --run <run_id> --include-remote` (the recorded selector in place of
  `local` for a run on a paired server). Read every row of every page,
  repeating the same query with `--cursor <nextCursor>` until no cursor remains. Match the
  rows to the dispatches you recorded. For a worker on a paired server the row may be missing
  or old and has no `terminalState`, so list it there too, before and after release
  (`worker-list --run <run_id> --on <server>`, with its own cursor). If the host or ownership is
  uncertain, leave the worker alone and report it. Report any unread pages.
- A worker in a new worktree can stay open after it finishes (`keepOpenByDefault`). Copy out its report,
  then run `orca orchestration worker-release --environment local --dispatch <id>` on
  the same host. `worker-read` works afterwards only while the history exists. Recheck all pages.
  Each worker's `terminalState` must be `released` or `retained` with a reason below; for
  `release_pending` or `release_unknown` follow Orca's `worker-teardown`.
  Report retained workers and any state you could not verify.
- **Just before removing a worker's worktree**, check that no worker, chat, setup or terminal
  is still running in it, that its branch tip is still the
  commit that was reviewed and, where its work was brought in, that the working branch
  contains it (`git merge-base --is-ancestor <tip> <working>`); a later commit stays for
  review. After rebase or cherry-pick, try `git cherry <working> <branch>`. Every
  patch should show `-` for an equivalent upstream patch. Keep the branch if a patch
  shows `+` (no match), a merge is unchecked or anything is uncertain.
  Files there that were never committed, ignored ones included (except the session's own scratch and copies of
  reports already collected, which follow [End session](end-session.md), step 3), and commits on no branch
  (the worktree's `HEAD` is not its branch tip) are kept unless the owner says otherwise; with no
  answer, keep them and name them in the report.
- Remove its worktree (`git worktree remove`) and branch once its work is in. On Windows,
  remove leftover junctions in its `node_modules` as links, never through them.
- Finish or release child workers, and bring in their work, before removing a parent
  workspace: deleting the parent in Orca's app can delete its children too.
- An abandoned worker may still be running. Its receipt's `warning` says how to check it and stop it by hand
  (Orca 1.4.323 or newer). Name a chat you cannot close for the owner.
- **`retained`** (exit 0, like `released`) has several reasons. Calling
  `worker-release` again clears only the two kept-open ones:
  - `ownership_transferred`: a later dispatch to the same worker took over its terminal.
    Release that later dispatch once it has finished; if the first still shows `retained`
    and its terminal and worktree are gone (check both), there is nothing more to close.
  - `user_requested` (kept open with `worker-keep-open` or `--keep-open`): release it once no
    one will use its chat.
  - `user_kept` (a person chose Keep open in the app): leave it. Once its worktree is deleted and
    its process has exited, `worker-release` clears it (Orca 1.4.320 or newer).
  - Any other reason, such as `external_terminal` (started on a terminal Orca did not
    create), `user_takeover` (a person took it over), `identity_unproven` (Orca cannot prove whose process it is) or `no_owned_resource` (made
    with `orchestration dispatch`): leave it, check whether anything still runs in its
    worktree, and name it with its reason.

## A whole-repository review

Use this split only when each area is large enough to repay handing it over.

1. One **read-only** worker per area (code, rules, documents, claims, tooling, the running
   app), each from the same **pinned commit**.
2. Each specification starts with what is *not* a finding, gives the bounds and stop
   from "Writing the task", and asks for one format per
   finding: `file:line` quoted, the rule broken or a failing case, the fix, a confidence.
3. Each ends with a **coverage list**, so "nothing found" can be told from "not looked at".
4. The coordinator checks each finding against the code and reports findings and coverage
   in the conversation. **Stop here unless the owner also asked for fixes.**
5. For approved fixes use separate worker branches, one commit per fix. Reproduce each
   behaviour failure with a test first. Apply fixes one at a time and run all checks.
   For review rounds see [`release.md`](release.md), "The release", step 4.

## A scheduled clean-up of leftovers

End session cleans up only what its own session made; what a session that crashed or timed
out leaves behind (build output, scratch, logs, worker worktrees, stray copies of settings) is
caught by a scheduled Orca automation in the repository's checkout, set up when the owner asks:

- **The owner decides once** whether it deletes the safe kinds itself or only reports them.
- **Safe to delete**: known disposable build output, scratch and logs at least seven days old
  that no session or process is using. Inspect contents and keep directories containing a
  repository, worktree, symlink or junction. Age alone does not show a path is disposable.
- **Worker worktrees**: after a fresh fetch, check that the tip is contained in
  `origin/<working>`, that no worker, chat or terminal is using the worktree, and that it
  has been inactive for at least a day. Apply the uncommitted and ignored-file checks under
  "Finishing: worktrees and release". Recheck immediately before ordinary `git worktree remove`.
- **Report only**: anything those checks cannot settle, including settings backups and
  unknown untracked or ignored files. Never print secret values or delete tracked files
  from a checkout that will stay in place.
- **Never touch**: the live settings file, local databases, installed skills and whatever the
  owner names.
- **Schedule it to the repository**: weekly for an active one, monthly for a quiet one; just
  after the repository's other weekly job, so the owner reads the reports together; at a time
  the machine is usually awake, with a missed-run grace window (three days) so a sleeping
  machine catches up. Verify the local checkout before creating the automation:
  `orca automations create --environment local --name <name> --prompt <what it does>
  --provider <agent> --workspace path:<checkout> --trigger "FREQ=WEEKLY;BYDAY=MO;BYHOUR=10;BYMINUTE=30"
  --timezone <zone> --missed-run-grace-minutes 4320`. Only bot automations take
  `--model` and `--effort` directly. For a plain automation with fresh runs pass
  them through, in the agent's own flags: `--extra-agent-args="--model <id> --effort <level>"`
  for Claude Code, Grok and Antigravity,
  `--extra-agent-args="--model <id> -c model_reasoning_effort=<level>"` for Codex.
- **Record it under "Agent tooling"**: its id, schedule, agent and fallback, what it deletes,
  what it reports and what it must never touch. Start's look at skipped scheduled runs covers it.

## The Orca bot

A bot is a long-lived Orca agent with its own chat and automations, created in Orca's app on
one machine (it does not travel with git). If "Project specifics" names one:

- Start asks it what it reported since the last session and carries on without waiting
  ([`start.md`](start.md)).
- It is report-only: it never pushes, merges, labels, closes or approves. That is this
  method's rule, written in its instructions, not something Orca enforces: check its
  instructions and access before relying on it. Check its findings like a worker's.
- **Nothing wakes the coordinator when it posts** a review on a pull request (it is not a
  worker of this session). Watch the pull request in the background until the bot's finished
  review appears, as a review or as a comment with its findings
  (`gh pr view <n> -R <owner>/<repo> --json reviews,comments`, once a minute, with an upper limit), rather than
  polling by hand. A status comment is not it: the bot may post "Working…" first.
- Keep `AGENTS.md` current if a review should check something: the bot reviews against it.
- **Reach it by its permanent id** in documents and routines (`orca bot list` shows it, as
  `bot:<uuid>`): a rename changes the name, not the id. Orca has no command to rename a bot;
  the owner does it in Orca's app, and the bot's folder keeps its old name.
  On a new machine, `orca bot list` also lists bots on paired computers, with the route to reach them.
- **A check of "what was released since last time" compares the release branch then and now**,
  not commits by date: a commit made weeks ago can be released today, a move between folders
  hides history from a path filter, and GitHub's compare lists at most 300 files.
  Compare the two file trees by blob id.
- **Its scheduled jobs are skipped while the machine sleeps past their missed-run grace
  window.** On waking, Orca runs a missed job only if it is still within that window; after
  it, the run is recorded as skipped (`orca automations runs --id <automation-id>`). On a
  machine that sleeps, make the window cover most of the job's period (days for a weekly
  job); Start reports skipped runs after a sleep ([`start.md`](start.md), step 2).
  A time with no row is neither a run nor a recorded skip
  ([Known Orca problems](orca.md#known-orca-problems)). `--limit` prints one page
  of at most 100; follow `--cursor` back to the last session.
- **GitHub events that arrive while Orca is closed are held** and delivered when it opens
  again. Orca's docs give a day as the wait for a person's request while the computer
  sleeps. For a GitHub event the wait is unverified. An event missed past
  the job's grace window is folded into a skipped row.
- **Its alert automations need the repository's alerts switched on** (Dependabot alerts at
  least; [`check.md`](check.md)), or they have nothing to watch; code scanning and secret
  scanning alerts raise the same event.

## Known Orca problems

Workarounds for faults seen or reported in Orca and the agents it runs. Once an issue is fixed
and the fix is checked, remove its row and any step above that repeats the workaround.

| Problem | What to do | Source |
|---|---|---|
| Antigravity stops for approval on a multi-line `worker_done` or one with `--body-file` | One-line `--body`, with `--report-path` for a longer report | stablyai/orca#76383, stablyai/orca#73516 |
| Antigravity, or Codex in a terminal, is reported as stopped while its own script runs | Have it wait for the script before ending its turn | stablyai/orca#52826 |
| A worker waiting on its own question can be reported as stopped, and `reply` may not wake it | Look for its open question first. Answer with `reply`, then `send` if it stays idle | stablyai/orca#77325 |
| `--effort xhigh` is refused for Antigravity over SSH or WSL, before 1.4.324, when its Chat uses any sign-in but a personal Google account, and when Orca cannot read the model list at launch | Use `high` or lower there, and no model id ending in a different level. Otherwise workers and `orca agent launch` on this machine take a listed `xhigh`; `orca agent models --environment local --agent antigravity --json` shows each model's efforts | stablyai/orca#73056, stablyai/orca#82230 |
| Codex 0.180.0 calls `-c` deprecated, but automations accept no other effort form for it | Keep `-c model_reasoning_effort=<level>` in `--extra-agent-args` | Orca 1.4.323 build |
| Codex's automatic review can refuse to start a server | The coordinator starts it | Seen on 1.4.316 |
| A message to a busy worker can become a second dispatch and report | Put the work in the first task where you can; for a worker on this machine `--delivery immediate` refuses instead. Release both | stablyai/orca#54979, reported on 1.4.286 |
| Only a remote named `origin` is probed for a default base | Always pass `--base-branch` and confirm with `git log -1` | stablyai/orca#65789 |
| A usage limit can look like a stall, with no reset time | Read the escalation and the worker's output | Seen on 1.4.316 |
| After a long gap only the latest missed automation run may be recorded | Report the times with no row | stablyai/orca#47794 |
| Missed automations can all start together on waking, even if staggered | Keep jobs that load the machine few or light | stablyai/orca#27545 |
| An OpenCode worker in a terminal can get its task before its model loads, and run on another model | Use Chat mode: `worker-start` has no flag for it and follows the owner's preference for new agent tabs (a bot's workers use Chat where they can), and its receipt names the mode. Then confirm the model in `opencode session export <id>` | stablyai/orca#54273, stablyai/orca#86339, not reproduced here |
| The `opencode2` agent refuses `--model` in a terminal, and before 1.4.326 in Chat too | Use Chat mode as above, or the `opencode` agent, which takes `--model` only in an existing worktree. Both take `--effort` | stablyai/orca#53687, stablyai/orca#81464, stablyai/orca#87468 and the 1.4.326 help, not tried here |
| OpenCode loads the `AGENTS.md` of a folder below its workspace only once the agent reads or lists something there | Name those instructions in the task | Seen on OpenCode 2.6.7 |
