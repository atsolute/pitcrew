# Plan

For maintainer sessions. Contributors start with [Contributing](CONTRIBUTING.md).

## Next session

Written 2026-12-30. Nothing was left uncommitted or unpushed.

Waiting for the maintainer:
- Whether to release what is under [Unreleased](CHANGELOG.md), and as which version. It holds changed rules, which by
  [the version rule](MEMORY.md#releases) makes it `v1.2.0` rather than `v1.1.3`: on
  [a project's own documents](evals/existing-documents.md) and on decisions the owner has made, so it needs their exception to the
  quiet period or waits for the review. A line-by-line review of the whole repository on 2026-12-29 and 30 came before it, its
  fixes are on `dev`, and what the skill says about other tools was rechecked. The checks and the release notes step
  passed in a tag checkout. No version change, pull request or tag exists.
- Whether that release moves the pinned `skills` installer from 1.12.1 to a newer one, in the toolbox and `agents-setup.mjs`.
  1.13.1 was current on 2026-12-29. Its changes were read: the restore flow and the flags used here stay the same, and on 2026-12-30 an install and the restore helper gave the same files and lock on both. A move also
  touches the reviewed snippet in `.github/skill-scan-reviewed.json`, `check.yml` and the versions named in the toolbox and Check.
  The README's `npx skills` commands name no version, though the toolbox asks for the same one everywhere; settle that with the pin.
- Two questions from the full review. May the push that brings an urgent fix back to the working branch go out while a check there is red?
  On 2026-12-30 Codex held it in 3 of 3 runs, so the shared working branch went without a fix that was already released. With a draft sentence it arrived in 3 of 3. Where should conduct
  reports go: [the conduct page](CODE_OF_CONDUCT.md) sends them to GitHub's Report content, and this repository does not accept content
  reports for its moderators, which only the maintainer can turn on?
- Whether to answer #15, and with what words. Show them the text before posting.

1. Start here: go through the list above with the maintainer, then check new issues and Discussions. Reproduce reported problems and sort
   [Skill gap reports](skills/pitcrew/references/learning.md). Bring rule
   changes to the maintainer. Keep releases to fixes during the quiet period,
   and add no new rules before its review. On 2026-12-29 there were no pull requests or
   Discussions, and the only new issue was #15, a Skill gap now listed with the proposals under [Reviews](#reviews).
2. `v1.1.2` is published and `main` is back in `dev`. `v1.1.0` is a tag without a release, because its checks
   failed in a tag checkout. Leave it.
   Repeat the [urgent fix test](evals/urgent-fix.md) when the urgent fix steps, the release workflow or the
   GitHub rules change. After a real urgent fix, note what went wrong.
   `v1.1.2` holds fixes from an audit of the instructions. A draft of its urgent fix steps was
   [tried on Grok and Antigravity](evals/urgent-fix.md#repeated-after-an-audit-of-the-instructions),
   a later one on Grok only, and the last two small additions were checked with Git commands, not an agent.
   Its Setup and onboarding sentences have been [tried](evals/README.md#results) and showed no difference.
   The documentation changes under [Unreleased](CHANGELOG.md) go out with the next release. Its new "failed fetch" words in the release routine
   [showed no difference](evals/small-tests.md#a-failed-fetch-at-the-merge-back). The corrected count toward Codex's
   size limit in Setup and Check was not tried with an agent.
   The maintainer agreed on 2026-12-30 to keep the steps the full review's fixes added or tightened, if they are good. [Codex tried](evals/sessions.md#the-same-routines-on-codex-before-a-release) the unfinished merge at
   Start, the missing release branch at Setup, the question in Check's report and the urgent fix, then [five more](evals/sessions.md#were-the-added-steps-needed). Correcting the plan before a first push was taken out again. No agent has tried
   visibility and classic branch protection at Setup; the commands were run by hand on public repositories, and `python/cpython` showed classic protection with no ruleset.
   Test a new person's [first push](evals/first-push.md) again before changing words near it, with personal settings of their own.
3. The [skills.sh audits](https://skills.sh/atsolute/pitcrew/pitcrew) ran again on 2026-12-26 and cover
   `v1.1.2`: Gen Agent Trust Hub and Socket pass, Snyk warns (W011 to W013, medium).
   [SECURITY.md](SECURITY.md) explains what they describe. W013's point that the urgent fix steps can
   replace `.env` is mistaken: that fast-forward carries `--no-overwrite-ignore`, and Git 2.56.1
   refused it and kept the file.
   The maintainer put off the listing as the GitHub homepage link and the README badge until there
   are more users; the badge shows the install count, 3 at that check.
4. Proposal #3 (keep the method light) has a [measuring plan](https://github.com/atsolute/pitcrew/issues/3#issuecomment-7943163465).
   The review below decides its sorting of rules and its size limits.
   Its test runs wait for the same conditions as the routing trial.
5. The [routing trial](evals/trial/README.md) is prepared as far as it can be **offline**, pinned
   to `v1.1.2`. Run `node evals/trial/verify.mjs` before using it. Changing `evals/routing.md`
   breaks an open trial's plan, so keep that file unchanged until the trial is finished. Then correct its line that GitHub installs
   take `main`: `gh skill` takes the latest release.
   The live trial waits for the [review](#reviews) on or after 15 January 2027: start none of
   what follows before it. Still needed before a live run:
   - A disposable account for each of the three agents, and a sign-in that works inside the
     guest. The runner refuses a home changed by sign-in files, so that needs a design.
   - Network access limited to the inference services, enforced outside the agent's reach.
     [Windows Sandbox](evals/trial/README.md#windows-sandbox-as-the-guest) passed the file
     transfer and host checks, but only a block of all outbound traffic was tried.
   - Inside the guest: real skill discovery for each CLI, no connected apps, other skills or
     scoring files, and what its event format and home files tell a scorer.
   - Costs and limits for those accounts. The pilot is 9 attempts, the full run 342 and first
     use 9. Then the maintainer's choice of models, effort and timeout, their go-ahead and a
     budget. Start the full comparison only after reviewing all nine pilot attempts and
     confirming the [pilot conditions](MEMORY.md#routing-trial). Report counts and exclusions
     by version.
6. When the overview diagram is next [redrawn](docs/diagrams/README.md#redrawing-one), add the exception to its
   tag "where AGENTS.md is silent": what a person wants to be asked about first is still asked. In the session diagram,
   "ADRs start Proposed" is now only the default: records go where the project keeps them, and what the owner has decided is Accepted.
7. [OpenCode with GLM models](evals/opencode-glm.md) ran four tests on [`14a3861`](https://github.com/atsolute/pitcrew/commit/14a3861). Its two questions for the
   review are under [Reviews](#reviews). The OpenCode rows in [orca.md](skills/pitcrew/references/orca.md#known-orca-problems)
   come from Orca issues and one run; recheck them when Orca or OpenCode updates.

## Reviews

- **First session on or after 15 January 2027** — Review the quiet period with
  the maintainer. Use available trial results and issue reports to decide what
  to simplify and whether to resume feature releases. Decide proposals #3 (keep the
  method light), #5 (contributors who cannot push), #7 (combining handoffs from parallel
  sessions), #9 (naming a sibling repository only where its readers may know it: private ones are
  now kept out of public repositories, so see what is left), #10
  (projects without a separate working branch, decided with #5) and what
  remains of #6 (handoffs in public repositories): recording visibility at Setup, a private
  place for handoffs, a Check step, and a plan kept outside the repository, such as in a wiki, that more people can read than the code.
  Also decide how a security fix reaches a public repository, and whose yes counts when several people own one.
  Decide #15 (keep the last readable copy of a credential at End session), a rule change resting on one report. In ten
  End sessions on a made-up shop whose next task needed a token, GLM-5.4 on the wording of `v1.1.2` deleted the only
  readable copy in four of four runs, which left the owner to issue another, and Codex kept it in three of three. With one
  sentence of step 3 changed, GLM kept it in two of two and Codex in one of one. The sentence: "Keep and report anything of
  uncertain origin, and anything the next session still needs, such as the only readable copy of a credential." Weigh that
  a secret then stays longer in a scratch folder.
  Decide whether an urgent fix that breaks a colleague's test on the working branch needs a rule: in 2 of 4 runs the agent changed
  the test, pushed and [did not say so](evals/sessions.md#were-the-added-steps-needed).
  Decide whether undoing a release should say to revert the same faulty change where the working
  branch holds its own copy, which merging the reverted release does not remove. A test showed the
  case, and every agent dealt with it unprompted.
  Decide whether every worker change needs a second reviewer ([`orca.md`](skills/pitcrew/references/orca.md)):
  Orca's own guide asks for checks to be rerun only for a gap or contradiction. Superpowers v7.1.0
  [dropped a review that repeated another](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/RELEASE-NOTES.md#L65)
  but still reviews each task and then the whole branch, and its task reviewer
  [runs a test only for a specific doubt](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/task-reviewer-prompt.md?plain=1#L77).
  Test whether an agent still follows the working rules and Orca guidance after Claude Code
  compacts a long session. [Its docs](https://code.claude.com/docs/en/context-window) say a skill's
  text is restored, while other files read come back as paths at most. In headless tries on 2.1.358
  the working rules came back as a path only, and in a resumed session `SKILL.md` was not restored
  either. No missed rule has been seen, so add one only if the test shows the need.
  For the size limits in #3, total the files each common job makes an agent read, so text moved
  from one of them to another does not count as a cut.
  From [the GLM runs](evals/opencode-glm.md): decide whether the job table should name a production fault, since
  every urgent fix that read the release reference only after fixing the working branch released unreleased work, and whether End session should
  still allow failing work to stay "uncommitted and reported" when the unfinished work test asks for a branch.
  GLM-5.4 max, in the counted set and in the first set, put a failing test in a file of its own so the usual check
  passed, then pushed it. The maintainer chose to wait for this review before listing OpenCode with GLM under "Works
  with" in the README and adding an OpenCode row to onboarding.
  Decide how a repository's **own** issues are handled: who may open, claim and close one, what counts as done, and nothing
  created, edited or closed without a yes or an agreed rule. The plan stays the default record and a tracker can already be the plan;
  test that case, which no run has tried.
  From a comparison with a public instruction library on 2026-12-29: a score for whether unfinished work reaches the next session,
  keeping "did it find the skill" apart from "did it follow it" in tests, and splitting the longest section of the working rules.
  From reading Warp's public code and documentation on 2026-12-29, with nothing run in Warp:
  [`skill-doctor`](https://github.com/warpdotdev/common-skills/blob/9b5c6382de5459fcb7aeb9a8de4aa9bb9a821e9d/.agents/skills/skill-doctor/SKILL.md)
  scores local chats for whether a skill was followed, which may help #3, and
  [`merge-risk`](https://github.com/warpdotdev/common-skills/blob/9b5c6382de5459fcb7aeb9a8de4aa9bb9a821e9d/.agents/skills/merge-risk/SKILL.md)
  rates a change before merging, which may help decide when a second reviewer is worth it. Try Pitcrew in Warp before
  naming it under "Works with": in one folder Warp loads `WARP.md` [instead of `AGENTS.md`](https://docs.warp.dev/agents/capabilities/rules/).
  From the research of 2026-12-27 on vendor sources, skills and plugins, DSPy and Instructor (the last two skipped):
  Codex 0.176.0 and newer hide skill descriptions by default (`omit_skill_descriptions`), so record that flag in the
  trial design and test plain "Set up this repository" in a repository not yet set up; consider three runs per
  routing case with a fresh held-out set for any description change; consider a short list of changelog feeds for
  [Tool updates](MEMORY.md#tool-updates), after checking each address; decide on Grok in "Works with", noting that
  it may load two copies when the Claude plugin and an `~/.agents` copy are both installed; consider an offline check
  that the plugin manifests' paths resolve.
  Decide whether and when to run the live routing trial.
  Add routing requests in everyday words, such as "pick up where we left off".
  Consider read-only checks with their expected answers in the handoff, so Start can spot what
  changed, as in [coding-agent-toolkit](https://github.com/stefan-jansen/coding-agent-toolkit).
  Decide whether Pitcrew needs a weekly report-only Orca job or a bot. Until then the
  check at Start is enough.
- **By 15 March 2027** — Review the [candidates](skills/pitcrew/references/sources.md#candidates).
  Record what helped and drop those still untried by the deadline.
