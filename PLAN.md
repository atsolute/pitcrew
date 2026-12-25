# Plan

For maintainer sessions. Contributors start with [Contributing](CONTRIBUTING.md).

## Next session

Written 2026-12-25.

1. **First: check that `v1.1.2` is published** and that `main` is back in `dev`. If not, finish the
   [release](AGENTS.md#maintainer-sessions) from its pull request. The maintainer approves the exact commit.
   `v1.1.0` is a tag without a release, because its checks failed in a tag checkout. Leave it.
   Repeat the [urgent fix test](evals/urgent-fix.md) when the urgent fix steps, the release workflow or the
   GitHub rules change. After a real urgent fix, note what went wrong.
   `v1.1.2` holds fixes from an audit of the instructions. A draft of its urgent fix steps was
   [tried on Grok and Antigravity](evals/urgent-fix.md#repeated-after-an-audit-of-the-instructions),
   a later one on Grok only, and the last two small additions were checked with Git commands, not an agent.
   Setup's new sentence was finished on Antigravity only, and onboarding's new line on changed
   instruction paths has not been tried with an agent. The maintainer chose to close both gaps after the release.
2. Check new issues and Discussions. Reproduce reported problems and sort
   [Skill gap reports](skills/pitcrew/references/learning.md). Bring rule
   changes to the maintainer. Keep releases to fixes during the quiet period,
   and add no new rules before its review.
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
6. Cut `evals/` by about half: for each test keep the rule, the result, the main miss and how to repeat it.
   Git keeps the longer pages. Leave `evals/routing.md` alone.
7. Consider asking for GitHub CLI 2.106 or newer where the README and toolbox offer `gh skill`: its notes fix an
   update that could install a skill from another repository reusing the name.
8. When the overview diagram is next [redrawn](docs/diagrams/README.md#redrawing-one), add the exception to its
   tag "where AGENTS.md is silent": what a person wants to be asked about first is still asked.

## Reviews

- **First session on or after 15 January 2027** — Review the quiet period with
  the maintainer. Use available trial results and issue reports to decide what
  to simplify and whether to resume feature releases. Decide proposals #3 (keep the
  method light), #5 (contributors who cannot push), #7 (combining handoffs from parallel
  sessions), #9 (naming a sibling repository only where its readers may know it: private ones are
  now kept out of public repositories, so see what is left), #10
  (projects without a separate working branch, decided with #5) and what
  remains of #6 (handoffs in public repositories): recording visibility at Setup, a private
  place for handoffs and a Check step.
  Also decide how a security fix reaches a public repository, and whose yes counts when several people own one.
  Decide whether undoing a release should say to revert the same faulty change where the working
  branch holds its own copy, which merging the reverted release does not remove. A test showed the
  case, and every agent dealt with it unprompted.
  Decide whether every worker change needs a second reviewer ([`orca.md`](skills/pitcrew/references/orca.md)):
  Orca's own guide asks for checks to be rerun only for a gap or contradiction.
  Add routing requests in everyday words, such as "pick up where we left off".
  Consider read-only checks with their expected answers in the handoff, so Start can spot what
  changed, as in [coding-agent-toolkit](https://github.com/stefan-jansen/coding-agent-toolkit).
  Decide whether Pitcrew needs a weekly report-only Orca job or a bot. Until then the
  check at Start is enough.
- **By 15 March 2027** — Review the [candidates](skills/pitcrew/references/sources.md#candidates).
  Record what helped and drop those still untried by the deadline.
