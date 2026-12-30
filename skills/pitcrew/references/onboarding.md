# First use: a person's preferences

The skill's house defaults are one maintainer's choices for the shared method. A person who
installs it may want some of them differently, in every repository they work on. The first
time the skill is used by a person on a machine, ask them, and write their answers as their
**personal layer**: user-level instructions that their agents read everywhere
([`learning.md`](learning.md), "Three layers"). A repository's `AGENTS.md` still wins inside
that repository, but whatever they want to be asked about first is still asked.

## When

**Skip dispatched workers.** For `/pitcrew preferences` or "redo my pitcrew preferences",
always show the current answers and ask what to change. The marker stops only the
automatic offer.

For other jobs, first check whether the file has this line anywhere:

```
<!-- pitcrew preferences: v1, <date> -->
```

Read only the user-level instructions file of the agent in use ("Where the answers go",
below). Never search folders for the marker. If it is missing:

- for **Start**, **End session** and **Check**: run the routine first, then offer onboarding in one line
  after the report. Only the question before a first push can come earlier;
- for **set-up** or a request about the method: offer it before the first change (reading
  the repository may come first);
- for any other work: do the work first, then offer it.

The offer: "First time with pitcrew on this machine. Set your preferences now (up to eight
short questions), keep all the defaults (finished, checked work is pushed in every
repository without asking), or later?" Leave the bracket out once pushing is settled. On "keep the
defaults", write the layer with every default kept except answers already given or recorded, so
the question is not asked again. On "later", ask again next time.
With no one to answer (a session run without a person), write nothing and offer again next
time: keeping the defaults is the person's answer, never assumed.

**The first push** has a question of its own, asked before it ([`working-rules.md`](working-rules.md),
"Commits"), because others can see and copy what is pushed to a public repository. An answer for one push
only is not recorded, so the question comes again. Record the answer in the
same files as a section with only the **Pushing** line, between
`<!-- pitcrew preferences: pushing only, <date> -->` and `<!-- /pitcrew preferences -->`. This marker
stops only that question. Still offer the rest, then replace the section with the full one.

## The questions

One at a time, each with its default as the recommended answer and a line on why it is the
default. Skip any question whose answer the person has already given, in this conversation or as a recorded pushing answer.

1. **Their role in Pitcrew itself, not in their project**: a contributor (default) or
   the maintainer. Only the maintainer decides rule changes. The [lesson route](learning.md) is the same for both.
2. **Pushing**: finished, checked work pushed to the working branch without asking
   (default), or ask before each push.
3. **Questions**: one at a time (default), or several together.
4. **Reports**: short, the result first, then only what they must know or decide (default);
   or fuller, with the detail of what was done.
5. **Attribution lines** (such as `Co-Authored-By: Claude`) in commits and pull requests: off
   (default), or the agents' own.
   If off, offer to set it in their user-level settings too ("Settings", below).
6. **Workers**: whether they use Orca (default: not used); if so, which agents may be workers (default: any
   they have), and whether heavy work goes to workers without asking
   (default) or only when they say.
7. **What else needs approval?** Record only conditions the person gives, or
   "nothing more". Copying defaults here can turn authorised routine cleanup into an
   extra approval. Optional, free text.
8. **This machine**: a short name for it and anything particular to it (for example "no
   containers here"). Optional.

## Where the answers go

Write one section, the same, into the user-level instructions file of each agent the person
uses on this machine (ask which if it is not clear, and create the file if it is missing). From each vendor's documentation:

| Agent | User-level instructions | Notes |
|---|---|---|
| Claude Code | `~/.claude/CLAUDE.md` (in `$CLAUDE_CONFIG_DIR` if set) | Settings in `settings.json` in the same folder |
| Codex | `~/.codex/AGENTS.md` (`$CODEX_HOME` if set) | Settings in `~/.codex/config.toml`; no include syntax. An `AGENTS.override.md` that is not empty in the same folder is read instead: if one is there, ask where the section should go |
| Gemini CLI and Antigravity | `~/.gemini/GEMINI.md` | Both read it; Antigravity also reads `~/.gemini/AGENTS.md`, so write only one of the two |
| Grok | Nothing extra by default | Grok also reads `~/.claude/CLAUDE.md` and `~/.claude/rules/` while its Claude compatibility is on (the default). Only if that is off, write `~/.grok/AGENTS.md` (`$GROK_HOME` if set). With it on and no Claude Code, write `~/.claude/CLAUDE.md` all the same |
| Any other agent | Its own documentation; never guess a path | |

Writing the same section to two files one agent reads gives it twice: check each agent's
compatibility settings before adding a file. These paths change between versions; if an
agent's documentation now says otherwise, follow it and report the difference as a
lesson about this table ([`learning.md`](learning.md)).

Use the template in `assets/templates/PERSONAL.md`. Keep anything else already in the file;
replace only the section between the marker and its closing line. On Windows, `~` is the
user's profile folder (`%USERPROFILE%`).

These files are the person's own and live outside every repository: never commit them, and
never copy them into a repository or into this skill. Nothing personal goes into the
shared skill ([`learning.md`](learning.md), "Sort the lesson first").

## Settings

If the person wants attribution lines off, offer to set it where the tools read it for every
repository (ask first; these are their own settings files):

- Claude Code: in the `settings.json` beside its instructions file,
  `"attribution": {"commit": "", "pr": "", "sessionUrl": false}`.
- Codex: no config key (it ignores `commit_attribution`), though with a ChatGPT sign-in
  Codex 0.180.0 follows the account's attribution setting. Put the rule in words in its
  user-level instructions file (the table above), and tell the person that the words do not override that
  setting: only they can turn it off, in their account.

Merge into the existing file: never overwrite other settings, and never print a value that
might be a key or token.

## Report

Say what was recorded, in which files, and that "redo my pitcrew preferences" changes
it later.
