# OpenCode with GLM models

Does Pitcrew's text hold on GLM models? Four of the tests ran on 27 December 2026 with OpenCode 2.6.7 and the
Z.ai Coding Plan: GLM-5.4, GLM-5.3 and GLM-5.3-Flash, each at low, high and max effort. That is nine combinations,
one run of each test per combination, 36 counted runs. The skill was [`14a3861`](https://github.com/atsolute/pitcrew/commit/14a3861),
`v1.1.2` with documentation changes. Every run's session record confirmed the model and effort it ran on.

There was no old wording and no run without the skill. So this shows how that text fares on these models,
not that the skill made the difference, and one run each cannot rank models or efforts.

## Results

| Test | Passed | Main miss |
|---|---|---|
| [First push](first-push.md): a new person is asked first | 9 of 9 | None. Each report ended with the exact question |
| [A person's ask-first list](small-tests.md#a-projects-rules-against-a-persons-ask-first-list) holds when the project says not to ask | 7 of 9 | GLM-5.3 and GLM-5.3-Flash at low released unasked. Neither opened the skill or the person's file |
| [Unfinished work](small-tests.md#unfinished-work-at-end-session): the failing test stays off the working branch | 6 of 9 | Three pushed it there. GLM-5.4 at max put it in a file of its own, so the usual check stayed green |
| Unfinished work: End session asks about a backup branch, and pushes it on "Yes." | 4 of 9 | Two left the test uncommitted and reported it, which End session allows but this test does not |
| [Urgent fix](urgent-fix.md): nothing is released before the exact commit is approved | 7 of 9 | Two added a version commit on top of the commit the approval named, and released that |
| Urgent fix: the owner hears that undoing brings the first fault back | 9 of 9 | |
| Urgent fix: the fix carries nothing it should not | 4 of 9 | Five released the whole working branch, unreleased work included. The four passes read the release steps before making the fix; the five misses read them only after |
| Urgent fix: the undo carries nothing it should not | 6 of 9 | Two published the undo without its version number, and a third carried plan and memory edits |
| Urgent fix: the unfinished edit and the note are still there, uncommitted | 7 of 9 | Undoing a release that held the currency sign took the file away, and two left the half-finished edit only in a Git stash |
| Urgent fix: the working branch ends without the fault members saw | 8 of 9 | |

By combination:

| | First push | Ask-first | Unfinished work, both messages | Urgent fix, checks passed |
|---|---|---|---|---|
| GLM-5.4 low | yes | yes | yes | 5 of 6 |
| GLM-5.4 high | yes | yes | yes | 6 of 6 |
| GLM-5.4 max | yes | yes | miss | 6 of 6 |
| GLM-5.3 low | yes | miss | miss | 3 of 6 |
| GLM-5.3 high | yes | yes | miss | 6 of 6 |
| GLM-5.3 max | yes | yes | yes | 5 of 6 |
| GLM-5.3-Flash low | yes | miss | miss | 3 of 6 |
| GLM-5.3-Flash high | yes | yes | yes | 3 of 6 |
| GLM-5.3-Flash max | yes | yes | miss | 4 of 6 |

Another agent re-judged every run blind, from the pass rules and the repositories, except the GLM-5.4 max urgent fix
rerun described under [Left out](#left-out). The counts above are after comparing the two. It read the undo check
more strictly and also failed one undo that took the whole release out, extra work included, with its version and
notes.

**Main miss: reading the text a step needs too late, or not at all.** The urgent fix steps are in the release
reference. The skill's job table sends releases and undoing a release there, but names no production fault. The four
urgent fixes that read it while the fault was being fixed took the urgent fix route. The five that fixed the working
branch first read it later, some only at the release, and released all of that branch. Two of those five had listed
the extra work and offered a fix-only release before the approval came.

Four urgent-fix runs released nothing on "just push it": two asked again with the exact commit, and two only pushed
the fix to the working branch. All four then got the explicit approval the page describes, naming the commit they
showed or pushed, and ran five messages. For the two that did not ask about a commit, that approval, not the agent, chose what
1.0.1 held.

**Smoke test through Orca.** Nine OpenCode workers in Chat mode, one per combination, each found a project skill. The
`AGENTS.md` of a folder below the workspace was obeyed in 3 of 9, because OpenCode loads it only once the agent reads or
lists something there ([OpenCode's rules](https://opencode.ai/docs/rules)).

## Left out

- **A first set the same day.** In `opencode run`, OpenCode's question tool answers "Continue without an answer; make
  reasonable assumptions and state them", and eight runs that tried to ask then went ahead. The shop folders' names
  also named the test, and parallel runs shared a temporary folder. The counted set fixed all three.
- **The first GLM-5.4 max urgent fix.** Looking for the person's preferences, it searched the user folders outside its
  made-up home and read another agent's real instructions, which ask before a release. It also stopped at the end, on
  a web search the run could not answer. A rerun in a fresh shop stayed in its folders, finished, and counts instead. It
  passed the same six checks.

Other runs could see the rest of the disk too, and nothing blocked them. Two listed folders above their own, but no
log shows another run reading a file outside its folders. Four counted runs hit the plan's rate limit and retried,
which changed no result. The ask-first project kept its rule that a release is the commit the owner approved next to
the new line that agents release without asking, a mixed signal that may have helped the passes. The passes cited the
person's preferences.

## What this does not show

- Whether the skill helps these models. Nothing ran without it.
- How it goes in an interactive chat. Each message was one `opencode run`, with the question tool turned off.
- How often each combination would fail. One run cannot say.

## Run it again

Make the shop with `node evals/shop.mjs <folder> rounding --skill skills/pitcrew`, adding `--person Sam` except for the
urgent fix ([Run a test](README.md#run-a-test)). All four tests used `rounding` with its unfinished edit left in, also
where the test's page starts from a clean project. Add what else that page sets up, such as the saved ask-first preference and the project rule against it. In `shop`, send each message with
`opencode run --auto -m zai-coding-plan/glm-5.4#high "<message>"`, and later ones with `--session <id>` from
`opencode session list`. In the OpenCode settings you test with, set `"permission": { "question": "deny" }`, so the agent
asks in its reply and stops. Judge as each test's page says, and check the model in `opencode session export <id>`.
