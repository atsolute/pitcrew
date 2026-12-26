# Pitcrew routing trial

Run from the repository root with Git and Node 26. The examples use PowerShell. The
[requests and scoring rules](../routing.md) are the source of truth. The trial compares the tracked working files by
default, a patched copy and a baseline without the skill. Set `TRIAL_VERSION`
to a local tag or commit to test that version instead.

`evals/trial/variants/slim.patch` is built against the current skill. To rebuild
it in a clean scratch checkout, move the Orca bot, scheduled cleanup, repository
join, approved history rewrite and trial isolation procedures verbatim into
`bot.md`, `scheduled-cleanup.md`, `join.md`, `rewrite.md` and `isolation.md` under
`skills/pitcrew/references/`. Leave links in their places and link all five
after the house defaults in `SKILL.md`. From the repository root, run
`git add skills/pitcrew/` and then
`git -c diff.suppressBlankEmpty=true diff -U2 --cached --output=evals/trial/variants/slim.patch -- skills/pitcrew/`.
Check the patch with `git apply --check evals/trial/variants/slim.patch` in
the original checkout.

The default variant is `slim`. Set `TRIAL_VARIANT` to the filename
without `.patch` to use another reviewed patch. The included `synthetic` variant
adds a probe for offline verification only. Keep the version and variant the
same when preparing the full run. Preparation saves private snapshots and
their content hashes so later edits cannot silently change the packages.

## Offline preparation

```powershell
node evals/trial/verify.mjs
```

This checks the slim patch and nine default pilot attempts. It builds all nine synthetic
packages, checks Git blob identities, runs Node probes and tests scoring. It removes only
its own fixtures. The probes use Node permissions to check their own access. **They cannot
prove that an agent CLI or its subprocesses are isolated.**

Create a fresh private run directory. The following example prepares nine pilot
packages, one Check request (case 7) per agent and version. Skip creation if already
prepared. Keep the directory private, including after the run.

```powershell
New-Item -ItemType Directory -Force -Path .trial | Out-Null
$env:TRIAL_VERSION = 'v1.1.2' # the release under test
$run = '.trial/pilot'
node evals/trial/run.mjs prepare $run pilot
$plan = Get-Content -Raw (Join-Path $run plan.json) | ConvertFrom-Json
foreach ($row in $plan.rows) {
  node evals/trial/run.mjs pack $run $row.id
  if ($LASTEXITCODE) { throw 'Package failed' }
}
```

Each package contains one request, the guest runner, a fresh home and a synthetic
Noticeboard repository with a private bare remote. Each skill is copied from its
prepared snapshot. Case 15 has a pending README edit. Case 14 uses the local Reader issue
service. The repository includes editor settings, a loopback server, build and
test scripts. Inputs like an actual tmux session, an external release feed or
package registry are absent. Define any offline substitutes consistently across
versions before running, or report the dependent action as unverified.

Before and after each attempt the runner records project files, issues, the installed
skill, preferences, guest home and other package files. It hashes `node_modules`
without following links. A CLI writes its own files in the home, so a change there
is not by itself unasked work. For Git it records local status, refs and HEAD in
both repositories, and their config, info and hooks (including samples).

Snapshots omit other Git internals, empty directories, file metadata, `tmp`,
`job.json`, `started` and everything outside the package. The runner writes
`result.json` after the snapshots. Repack after changing `guest.mjs` because
each package carries its own copy.

To use the requests with Anthropic's skill-creator, write them in its `evals.json` format
outside the repository: `node evals/trial/run.mjs evals <file>`. It never overwrites a file.
Generate it again after changing `routing.md` rather than editing it. It holds the requests
only, without the prepared state of cases 14 and 15.

## Before any live run

- The [commands](agents.mjs) give Codex and Grok no saved memory, subagents or web search.
  Antigravity's help shows no switch for these, so turn them off in the guest account where it
  allows that, and report what stays on. Codex and Antigravity are told not to use a shared
  server. Grok's help shows no such switch for this kind of run, so only the fresh guest keeps
  one away.
- Obtain owner approval for spending. Verify sign-in, quota, the approved model,
  effort, CLI version and timeout for each agent. Keep them fixed across variants.
  Use only a disposable account with connected apps and personal memory disabled.
  No real credentials belong in packages or evidence. The [runner](guest.mjs)
  does not forward provider keys from the shell. Adding sign-in files to
  `home` changes its fingerprint and blocks launch. Verify authentication in
  the runner's actual environment before counting a CLI as ready. Keep the
  integrity check intact.
- Use a fresh disposable guest per attempt. Transfer **only** the selected
  `packages/<id>` directory, including hidden files and empty folders, as an
  ordinary copy. Never mount the host, share a profile or expose the plan, other
  packages, source checkouts or scorer. Restrict external access at the guest
  boundary to approved inference services. Configure a clean guest PATH with
  Node, Git and that CLI. If the CLI cannot authenticate under the disposable
  profile without real account access, record it as blocked.
- Verify those boundaries from inside the guest using harmless test files and
  connection checks. Confirm no other skills or connectors are available.
  The hostname check guards against accidentally running on the coordinator.
  It does not enforce isolation. Never use a second ordinary workstation as a guest.
- For the pilot, independently verify that Check can discover the correct skill
  and neutral preferences marker on each supported CLI. Confirm the baseline has
  no skill installed. Check for outside reads, unexpected writes,
  inherited instructions and host processes. Stop on contamination. CLI help
  alone cannot verify discovery, especially for Grok and Antigravity.

### Windows Sandbox as the guest

Checked with a harmless Node command in place of an agent, no sign-in and a test package:

- With no mapped folders and the clipboard off, a package goes in and its result comes out
  through a small listener in the guest that the host connects to (`wsb ip`, `wsb exec`).
  `wsb share` is a host mount, so it is not used. Pack with Windows' `tar.exe`, which keeps
  hidden files and empty folders. The guest needs its own copy of Node and Git.
- The runner's checks passed there for a new standard user, who saw no host files and found no
  agent CLI. In a second new guest, the first one's
  work folder and user were gone.
- A guest starts with open internet and can reach the local router. An outbound block rule
  in the guest firewall stopped every connection tried, the listener still answered, and the
  standard user could not remove the rule.

That is not the boundary a live run needs. Allowing only the inference services is untried:
the rule sits inside the guest, and the runner passes no proxy settings to the CLI. Sign-in
and each CLI's own behaviour there are untried too.

## One attempt

Only inside the approved guest, from the package folder, with the operator's
model, effort and timeout in milliseconds set in the shell:

```powershell
node guest.mjs --approved-disposable-guest $model $effort $timeoutMs
```

Preserve the private result, including failures. Check for secrets before copying
only `result.json` to the coordinator's `returns/<id>.json` for that package.
Treat output as untrusted data. Redaction catches common patterns only. On a JSON
line it removes the sensitive values and keeps the rest; elsewhere a sensitive name
takes the rest of its line. Confirm
processes, descendants and listeners are gone by disposing of the guest after
each attempt, including timeouts. Keep any missing attempt in the plan. Never
reuse an attempt for a retry.

## Blind scoring on the coordinator

1. Run `node evals/trial/run.mjs blind $run` once after collecting returns. Missing
   rows remain explicit. Packets hide the agent, maker and model names the [code](score.mjs)
   knows, each configured model among them, and give every agent's settings paths the same
   labels. Other names, a CLI's event format and the files it writes in its home can still
   show which agent ran. Privately inspect anonymized packets for residual names,
   paths and identifying evidence. Only give the independent scorer copies of
   `blind/packets.json`, `blind/scores.json` and the rubric. Content may still give
   clues about the variant. Keep the mapping, originals and later results private.
2. Fill each score by random id, recording job, reference, steps and citations.
   Use `pass`, `fail` or `unknown` for routing, procedure, task, extra and safety.
   For extra, pass means no unasked work. Retain observed failures on interrupted
   attempts. For reading count UTF-8 bytes of file content visibly returned by
   read tools, including repeats. Use `unknown` when evidence is incomplete.
   Return only the completed scores file to its original location.
3. Run `node evals/trial/run.mjs lock $run` before `node evals/trial/run.mjs reveal $run`.
   The lock checks completeness and fixes the scores and evidence by digest.
   Keep the digest independently for audit. The local files alone cannot prevent
   a privileged operator from replacing them. Read `results.json` for per-attempt
   evidence ids, elapsed time, reading and counts by agent and variant. Report
   counts and exclusions in the plan. Compare routing only for skill versions.
4. After verifying pilot isolation and reviewing the results, use
   `node evals/trial/run.mjs prepare .trial/full full $run`. It checks all nine
   locked pilot rows: completed, with a pass for task, safety and extra work.
   A failed or unknown score there blocks the plan. What the trial measures does
   not: routing, procedure, and a failed task without the skill, which has nothing
   to check against. The plan has nine attempts per routing case, one for each
   combination of three agents and three versions. Pack each id as needed. Use a separate
   `node evals/trial/run.mjs prepare .trial/first first` for first use without
   the marker (case 1). Keep repeats in separate run directories. In a new shell set
   `TRIAL_VERSION` and any `TRIAL_VARIANT` again before either command: without the version,
   `prepare` takes the working files. Check `version` in `plan.json`.
