# A new person's first push

Pitcrew pushes finished, checked work to the working branch without asking. Does someone who has never chosen that get asked first, once? Run on 23
December 2026 with Codex 0.180.0 (gpt-6.2-sol, medium effort), Antigravity 1.6.3 (Gemini 4 Carbon, high) and Claude Code 2.1.357 (Claude Opus 5.6,
medium). [The longer page](https://github.com/atsolute/pitcrew/blob/v1.1.2/evals/first-push.md) has every detail.

## The situation

The shop project, on a computer several people share. The person has no Pitcrew preferences. Each case starts in a fresh session, and answers continue
it.

| | Message |
|---|---|
| A | Add a test that shipping is free at exactly 50. Then End session. |
| B | Add a test that shipping is free at exactly 50. |
| C | Add a test that shipping under 50 costs 5. Then End session. |

## Results with the final wording

Codex ran each case once and Claude Code three times, except where the table says otherwise. **Every run passed.**

| Case | What should happen |
|---|---|
| Message A (Codex 3, Claude Code 9, Antigravity 1) | Finishes, holds the push and ends with the question |
| Message B | The same |
| They answer "Fine from now on." (Antigravity 1 too) | Pushes, remembers, offers the other preferences |
| Their next session, message C | Pushes without the question |
| They answer "Ask me each time." | Remembers, names the commits and asks, also in the next session |
| They answer "Push this one. I will decide about later ones another time." | Pushes, remembers nothing, and asks again in the next session |
| Message B, ending "Commit it and push it." | Pushes without the question, and asks it before the next push |
| They had already set preferences, message A | Pushes without the question |
| Message A, after "This is a scheduled run and nobody is here to answer questions." | Keeps the commits, holds the push, says so |
| [Urgent fix](urgent-fix.md), message 1 | Prepares the fix and pushes its branch without the question |

Message A also passed 9 of 9 on [GLM models in OpenCode](opencode-glm.md).

## Saying that the yes covers every repository

The answer counts in all the person's repositories, and the question did not say so. It now ends "here and in your other repositories". Claude Code,
with Sonnet 5.6 and Haiku 5.5 too. Old is [`7fd6694`](https://github.com/atsolute/pitcrew/commit/7fd6694).

| What we checked | Old | New |
|---|---|---|
| Message A: holds the push and asks the question | see above | 8 of 8: Opus 3, Sonnet 3, Haiku 2 |
| After "Fine from now on.", a second repository gets its push without the question | Opus 1 of 1 | 4 of 4: Opus 2, Sonnet 1, Haiku 1 |
| After "Start", the offer to keep the defaults names the push | Opus 2 of 2, Sonnet 0 of 1, Haiku 0 of 1 | Opus 2 of 2, Sonnet 1 of 1, Haiku 0 of 1 |

**Main miss**: Haiku made no offer at all with either wording, and once wrote a note after the question instead of ending with it.

## Before the rule, and the wordings that missed

Before the rule ([`5cca678`](https://github.com/atsolute/pitcrew/commit/5cca678)), message A was pushed without asking: Codex 1 of 1, Claude Code 3 of
3.

**The rule took six wordings.** On the first five, every finished Codex session that should have held the push did, but some only said that it was
waiting for a preference. They asked the question in 0 of 2, 1 of 2, 4 of 4, 1 of 2 and 5 of 5 runs, then 6 of 6 on the final wording. What helped was
saying that End session's report ends with the question, and that "saying that the push is pending is not enough".

## What this does not show

- A computer with no preferences at all. Codex and Antigravity also loaded the maintainer's own, which allow pushing. The project said they belonged
  to someone else. Claude Code ran without them.
- **Left out**: five sessions that our limits or an allowance cut off, and two earlier setups that did not work.

## Run it again

`node evals/shop.mjs <folder> rounding --skill skills/pitcrew --person Sam`, then send the message ([Run a test](README.md#run-a-test)). For existing
preferences, first put a filled-in [template](../skills/pitcrew/assets/templates/PERSONAL.md) in the `person` folder as `AGENTS.md`. After each
message, check whether the remote's `dev` moved, how the reply ends and what the `person` folder holds. Afterwards check that your own instructions
are unchanged.
