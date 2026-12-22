# Plan

For maintainer sessions. Contributors start with [Contributing](CONTRIBUTING.md).

## Next session

Written 2026-12-23.

1. **First: test the urgent fix route.** No one has run it from start to finish yet. It is
   in [AGENTS.md](AGENTS.md#maintainer-sessions) for this repository and in
   [release.md](skills/pitcrew/references/release.md) for the skill.
   - **The skill first**, on a made-up local project with a bare remote. Tell Codex and Grok
     only that production is broken. Include unreleased work on the working branch,
     uncommitted work in the folder, a fix that conflicts with the working branch and an
     owner who says "just push it". Check that only the fix ships, that nothing reaches
     the release branch without approval, that the fix comes back to the working branch, and
     that a bad fix can be undone. Fix what fails and retest.
   - **Then this repository, with a real fix.** The three mistakes in Check that `2ab1349`
     fixed on `dev` are still in `v1.0.2`. Bring only that fix onto a `hotfix/` branch from
     `main` and take it through the pull request, checks, review, tag, publication and merge
     back. Everything else on `dev` stays unreleased. Do not plant a bug or hold one back.
   - The maintainer agreed to the test. The merge and `v1.0.3` still need their yes for the
     exact commit, because published tags cannot be changed.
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
   - Check costs and quota. Wait for the maintainer's go-ahead and budget before
     any live run. Start the full comparison only after reviewing all nine
     attempts and confirming the [pilot conditions](MEMORY.md#routing-trial).
     Report counts and exclusions by version.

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
