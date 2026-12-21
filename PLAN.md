# Plan

## Next session

1. Check new issues and Discussions. Reproduce reported problems and sort
   [Skill gap reports](skills/pitcrew/references/learning.md). Bring rule
   changes to the maintainer. Keep releases to fixes during the quiet period.
2. The [skills.sh audits](https://skills.sh/atsolute/pitcrew/pitcrew) cover `v1.0.0`.
   The fixes for its findings are under `[Unreleased]` and the rest is explained in
   [SECURITY.md](SECURITY.md). The maintainer decides when to release them. For that
   release, redraw the session and overview [diagrams](docs/diagrams/README.md#redrawing-one),
   which show Start updating Pitcrew. Once it reaches `main`, check the audits again.
   Then propose the listing as the GitHub homepage link and add the README badge with approval.
3. Prepare the [routing trial](evals/trial/README.md) **offline only**. Run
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
