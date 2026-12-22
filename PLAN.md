# Plan

For maintainer sessions. Contributors start with [Contributing](CONTRIBUTING.md).

## Next session

Written 2026-12-22.

1. First, with the maintainer: finish their private post-launch list, kept outside
   this repository.
2. Check new issues and Discussions. Reproduce reported problems and sort
   [Skill gap reports](skills/pitcrew/references/learning.md). Bring rule
   changes to the maintainer. Keep releases to fixes during the quiet period.
3. `v1.0.1` carries the fixes for the [skills.sh audit](https://skills.sh/atsolute/pitcrew/pitcrew)
   findings on `v1.0.0`, and [SECURITY.md](SECURITY.md) explains the rest. Check
   whether the audits now cover `v1.0.1` and read them again. If they still show
   `v1.0.0`, offer the maintainer a re-audit request to skills.sh.
   Then propose the listing as the GitHub homepage link and add the README badge with approval.
4. Switch the two commands in `skills/pitcrew/assets/agents-setup.mjs` from a shell call to
   `execFileSync`, so CI's skill scanner stops rating them critical. It waits on `dev` for
   the next fix release ([Releases](MEMORY.md#releases)).
5. Maintainer's proposal #3 (keep the method light) waits on the routing trial for evidence.
   A reply with a plan to measure which rules sessions skip goes to the maintainer first.
6. Prepare the [routing trial](evals/trial/README.md) **offline only**. Run
   `node evals/trial/verify.mjs`. Prepare the [cases](evals/routing.md) in
   skill-creator's `evals.json` format for the next run and pin the release tag.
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
  to simplify and whether to resume feature releases.
- **By 15 March 2027** — Review the [candidates](skills/pitcrew/references/sources.md#candidates).
  Record what helped and drop those still untried by the deadline.
