# Plan

For maintainer sessions. Contributors start with [Contributing](CONTRIBUTING.md).

## Next session

Written 2026-12-23.

1. **First: finish the urgent fix test.** `v1.0.3` took the route in this repository from
   branch to merge back. On a made-up project, Codex, Claude Code and Antigravity passed all six
   things we checked with the corrected [release.md](skills/pitcrew/references/release.md) on `dev`
   ([results](evals/urgent-fix.md)).
   - Run Grok on the latest text on `dev`, which changed after those runs, with the same messages and pass
     rules, and add its results. Claude Code passed again on the changed text.
   - Repeat the test when the urgent fix steps, the release workflow or the GitHub rules
     change, not on a schedule. After a real urgent fix, note what went wrong.
2. Check new issues and Discussions. Reproduce reported problems and sort
   [Skill gap reports](skills/pitcrew/references/learning.md). Bring rule
   changes to the maintainer. Keep releases to fixes during the quiet period.
3. `v1.0.1` and later carry the fixes for the [skills.sh audit](https://skills.sh/atsolute/pitcrew/pitcrew)
   findings on `v1.0.0`, and [SECURITY.md](SECURITY.md) explains the rest. We asked
   skills.sh for a [new audit](https://github.com/vercel-labs/skills/issues/3291). Check
   whether the audits now cover the latest release and read them again.
   Then propose the listing as the GitHub homepage link and add the README badge with approval.
4. Proposal #3 (keep the method light) has a [measuring plan](https://github.com/atsolute/pitcrew/issues/3#issuecomment-7943163465).
   The review below decides its sorting of rules and its size limits.
   Its test runs wait for the same conditions as the routing trial.
5. Prepare the [routing trial](evals/trial/README.md) **offline only**. Run
   `node evals/trial/verify.mjs`. Pin the release tag for the next run.
   Changing `evals/routing.md` breaks an open trial's plan, so keep that file unchanged
   until the trial is finished.
   - Prove two-way file transfer without host mounts, disposable sign-in under
     the sealed profile and network access limited to approved inference services.
     Verify that real profiles, connected apps, other skills and scoring files
     are unreachable from each fresh guest.
   - Hide which agent wrote a run. The scoring packets still show it through the names
     `claude` and `agy` and the shape of each agent's settings paths. Test for both.
   - Give each agent the same limits: for Codex `--no-read-memories`, `--no-subagents` and
     `--web-search disabled`, and for Antigravity `--no-server`. Codex 0.180.0 deprecates
     `-c`, so use `--effort`.
   - Check costs and quota. Wait for the maintainer's go-ahead and budget before
     any live run. Start the full comparison only after reviewing all nine
     attempts and confirming the [pilot conditions](MEMORY.md#routing-trial).
     Report counts and exclusions by version.
6. Rule changes for the maintainer to decide, one at a time. Each has been checked and has a draft:
   - Say in the first push question that the answer covers every repository.
   - Show an issue's text before posting it on a repository someone else owns.
   - Check the history for private details before a repository becomes public, and keep the plan and memory out of
     published packages.
   - Offer to push unfinished work on its own branch as a backup, and let the handoff through while a check is red.
   - Before undoing a release, say what data entered since then it would delete.
   - Say what to do when a colleague has pushed first (decide with #7), and whether a folder with only untracked files counts as clean.
   - Read an outside pull request before running it, and never hand a worker a step that was refused to the session.
   - Say how to undo Setup, and that the secrets rule in [SECURITY.md](SECURITY.md) is an instruction, not a barrier.
7. Haiku loses decisions said in passing and opens `.env` files ([results](evals/sessions.md#a-handoff-with-things-said-in-passing)).
   Decide whether to say which models Pitcrew suits.
8. When the overview diagram is next [redrawn](docs/diagrams/README.md#redrawing-one), add the exception to its
   tag "where AGENTS.md is silent": what a person wants to be asked about first is still asked.

## Reviews

- **First session on or after 15 January 2027** — Review the quiet period with
  the maintainer. Use available trial results and issue reports to decide what
  to simplify and whether to resume feature releases. Decide proposals #3 (keep the
  method light), #5 (contributors who cannot push), #7 (combining handoffs from parallel
  sessions), #9 (naming a sibling repository only where its readers may know it), #10
  (projects without a separate working branch, decided with #5) and what
  remains of #6 (handoffs in public repositories): recording visibility at Setup, a private
  place for handoffs and a Check step.
  Add routing requests in everyday words, such as "pick up where we left off".
  Consider read-only checks with their expected answers in the handoff, so Start can spot what
  changed, as in [coding-agent-toolkit](https://github.com/stefan-jansen/coding-agent-toolkit).
  Decide whether Pitcrew needs a weekly report-only Orca job or a bot. Until then the
  check at Start is enough.
- **By 15 March 2027** — Review the [candidates](skills/pitcrew/references/sources.md#candidates).
  Record what helped and drop those still untried by the deadline.
