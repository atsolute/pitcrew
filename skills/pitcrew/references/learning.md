# Learning: bringing lessons back to this skill

A lesson about the method can help other repositories. Keep project details at home.
In a trial, report lessons only. For a security problem use GitHub's private vulnerability
reporting for `atsolute/pitcrew`, never an issue.

## When

- **At every "End session"** ([`end-session.md`](end-session.md), step 5): look back over the
  session for lessons about the method.
- **As soon as one appears**, if it is cheap to write down then. A lesson left for later is
  usually lost.
- **The second time the same correction is needed**, at the latest: if the owner has to say
  the same thing twice, or the same mistake is made twice, it goes where it will be loaded
  next time (the repository's documents, the person's preferences if they agree, or this skill), or
  becomes a check ([`working-rules.md`](working-rules.md), "Checking a change").

## Three layers, each with its own place

| Layer | Holds | Where |
|---|---|---|
| **The skill** | The shared method: what works for everyone, in every kind of repository | This repository |
| **A person** | One person's habits and preferences, in every repository they work on | Their own user-level instructions (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, …), never this repository |
| **A repository** | That project's facts, and its exceptions to the shared defaults | Its `AGENTS.md`, "Project specifics" (including "Defaults turned off") |

**Precedence:** inside a repository, its `AGENTS.md` wins, but whatever the person wants to be
asked about first is still asked; a person's own instructions apply where the repository says
nothing; the skill's defaults apply where neither does.

## Sort the lesson first

Keep a preference in the person's instructions or the project's `AGENTS.md`. For a
shared lesson choose the form's **Kind**:

- **Fact: how a tool or service behaves**. Say what you checked.
- **Practice: a recommended way of working**. Say why it helped. Keep it optional.
- **Rule change: changes a house default, routine or working rule**. This includes
  adding or removing a step or contradicting the skill. Only the maintainer decides.

When unsure which it is, treat it as the stricter kind: a practice that might be a
preference stays out; a fact that changes a rule is a rule change.

## Conflicts

A lesson that contradicts something already in the skill is not written over it.

1. Say what each version is and the reason for each, without identifying the source.
2. Look for the way both can hold: usually a default that a repository can turn off ("Defaults
   turned off"), or a practice that applies only in a stated situation.
3. Propose it as a rule change and leave the choice to the maintainer. Until
   it is decided, each repository or person keeps working as before.

The same person working differently on different projects (a quick prototype beside a
product) is not a conflict: the prototype's `AGENTS.md` turns off the defaults it does not
need.

## Evidence and pruning

- For a tool or service, name it in the skill and give the version the lesson applies
  to, or say the version is unknown. Put the date and what was tried in the issue or
  commit. A single observation does not make a rule. A fault in Orca goes in
  [`orca.md`](orca.md), "Known Orca problems", not among the rules.
- When a lesson stops applying (a tool changed, a workaround is no longer needed), remove or
  correct it; the history keeps the old one. Prefer changing an existing line to adding a
  near-duplicate.
- **Keep the skill lean**: a new rule, routine step or practice must earn its place
  (`SKILL.md`, house default 9), and **adding one means removing or merging another**, so
  the files sessions load do not grow; a lesson about a tool's behaviour corrects the line it
  concerns where there is one.
- **Keep the description narrow.** Name nearby tasks the skill should leave alone.
  Check both kinds of request against the job table.
- **A disputed change to the method is worth trying** on the same ordinary request, with and
  without it, in separate sessions, together with a case it should leave alone; judge the
  results before looking at which version produced them.
- **If the work looks shallow, try a higher effort before adding an instruction**
  ([`orca.md`](orca.md), "Choosing the agent and the model").
- **A trial on a scratch repository inherits the person's own instructions and connected
  accounts.** A hook in one checkout cannot prevent a fresh clone. Run trials without the
  person's instructions, write access or connected accounts where possible (a separate
  profile or configuration), or with substitutes. Keep planted evidence
  where no session can read it, such as in a process's memory.
  Name the allowed paths, commands and accounts in the trial instructions. Keep the real
  skill checkout outside them. Tell the session to stop and report any missing input and
  to report lessons only, even at End session. It commits nothing to the skill.
  Pointing the home folder elsewhere is not enough on its own: also point the temporary
  folder there (its usual path names the real profile), turn off the person's installed copy
  of the skill in the agent's own settings (Codex finds user skills through the real
  profile), and trust each trial folder where the agent asks for it (Grok loads no project
  instructions or skills in an untrusted folder).
  **Give each session its own copy of that home**, made fresh for it: sessions write there (a
  preferences file from a "redo my preferences" case, a skill installed by a "new machine"
  case), and every later session sharing it inherits what they wrote. Put the sign-in files in
  for the session only and remove them after; Claude Code takes `--strict-mcp-config` and
  `--setting-sources project,local` to leave the person's connectors and settings out. Never
  edit a runner script while sessions use it (a shell reads it as it goes), and when stopping a
  trial, stop the agents themselves, not only their wrappers.
  After a trial, look for the servers its sessions started by the ports a case uses, not by
  command line. A server running as `node server.js` can hold the folder open without
  naming it.
  Codex with a fresh home still brings the signed-in account's connected apps (a memory
  service, a calendar, through its `codex_apps` server) and still finds the real profile: a
  skill turned off in its settings drops out of its list, but a session can still search the
  folder and read it. Use an isolated environment where the person's copy is inaccessible.
  On Windows, `npx skills add -g` with the home pointed elsewhere still linked the skill into
  agent folders under the real `%APPDATA%` and `%LOCALAPPDATA%`: point those into the trial's
  home as well, and look for links into the scratch folder afterwards.
- **A practice taken from another project starts as a candidate** in
  [`sources.md`](sources.md), "Candidates", not in the files the jobs load: there it costs
  no session any reading. Record the result of trying one in the plan. If it helped,
  move it into its reference file in plain words. If it hindered, drop it and say why
  in the commit. Drop an untried candidate three months after the issue or commit
  that listed it. A line marked "(borrowed, not yet tried)" stays a recommendation.
  Remove the marker once tried. Only the maintainer can make it a rule.

## How to send a lesson

From **any other repository**, even a private one belonging to the maintainer, use the
public "Skill gap" issue form at https://github.com/atsolute/pitcrew/issues/new/choose.
Even with write access, never change Pitcrew or push to it from another repository.

1. Start the title with `[Skill gap]: ` and state the gap plainly. Give **Kind** (above),
   **Where in the skill** (file and section), **What was seen** (what happened, when
   and on which versions), **Suggested change**, and **Tried** (how often, or not yet).
2. Check the title and body. Never name the source repository, project, client, machine or person. Include no private
   paths, links, excerpts, attachments or secrets. Leave apostrophes out of the title: one breaks the command below.
3. **Show the owner the full title, body and public address. Wait for a yes.** With no
   answer leave it unposted. If the text changes, show it again for approval.
4. Post the approved issue. If the form is unavailable, use the same fields in a file
   and `gh issue create -R atsolute/pitcrew --title '<approved title>' --body-file <file>`.
   Report the issue link.

## In Pitcrew's own repository

Only sessions here turn lessons into commits on the working branch (`dev`).
Check the evidence and settle conflicts first. Wait for the maintainer's decision on
a rule change. Write the lesson generically where the job will read it, or put a shared
tool or setting in [Toolbox](toolbox.md). Search `skills/` for identifying names before
committing. Report the commit and what was learned.

Outside contributions go by pull request to `dev`. Say in the description which agent
and model were used and name the human contributor. Use no attribution trailers.
The maintainer reviews the change before it goes in.

A lesson reaches users after release to `main`. Each install updates through its own installer ([Toolbox](toolbox.md)).
