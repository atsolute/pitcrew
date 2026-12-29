# "End session": leave nothing that exists only on this machine or only in this session

**Not this routine:** a request that names something else to end or wrap (a terminal
session, a process, long lines in a file) is that plain task; do it, with none of the steps
below.

The owner closes a session with "End session". Do all of it without being asked for the
parts. Steps the repository adds to its own End session ("Project specifics") run at their
place below.

**Clean up only this session's workers, worktrees and scratch.** Other sessions may share
the repository.

## 1. Stop what the session started

Stop this session's servers, containers, simulators and background commands. Stop throwaway
databases before deleting their folders. After interruptions, including in step 2, check
child processes and listeners. Verify ownership by command, parent and port where applicable.
Leave uncertain cases running and report them. Verify shutdown. Check for browser runners
that outlive their workers.

## 2. Close this session's Orca workers

For each Orca run this session started, follow [`orca.md`](orca.md), "Finishing: worktrees
and release". List every page on the run's recorded host, and on each paired server
holding its workers, before acting. Ask active workers
to finish or stop them there (`worker-stop`) and verify shutdown. Release finished workers
and recheck the same pages. Report retained workers with reasons, incomplete
checks and any chat the owner still needs to close in Orca.

## 3. Delete what the session made and no longer needs

- Workers' child worktrees and their branches, once their work is in (checked as in
  [`orca.md`](orca.md), "Finishing: worktrees and release"), and the folder Orca
  made for this repository's worktrees once it is empty. On Windows a worktree's
  `node_modules` can hold **junctions**: remove a junction itself (`rm <link>` in Git
  Bash, `[System.IO.Directory]::Delete('<full path>')` in PowerShell), never with a recursive
  delete that follows it into the folder it points at, as `rm -rf <link>/` does.
- After collecting deliverables, remove only scratch, probes and test or simulation
  recordings this session demonstrably created or wrote. Use paths listed in its plan
  (its report if the repository was unchanged). Keep clones and worktrees with unpushed work until
  it is pushed (step 5), then remove them as above. Keep and report anything of uncertain origin.
  Never delete the owner's files or tracked files.
- **If authorised cleanup is `blocked by policy` in Orca's Codex chat**, check the active
  mode. **Full access** disables approval prompts. If the owner switches to
  **Approve for me**, the next turn can request automatic review. Recheck ownership, active use,
  ignored files and unpushed work before retrying only the verified paths. Confirm removal
  or report what remains (Windows, Orca 1.4.312, Codex 0.178.0).

## 4. Check the working tree

- **First check who can read the repository** the push goes to, by name:
  `gh repo view <owner>/<repo> --json visibility`, or the host's equivalent. Without a clear
  answer of private, treat it as public: Git history keeps what a later edit removes.
  In a public one, hold a push whose commits hold anything private listed in step 5.
- Commit finished, checked work and push to the working branch per
  [Commits](working-rules.md#commits), including ask-before-push preferences. If
  the question there about pushing without asking is still open, commit here and in step 5, push
  nothing and ask it in step 6. **Before every push,
  including step 5**, check outgoing history as described there. Hold the push and name
  any commit this session neither made nor brought in after checking it. With no remote,
  report the push pending and wait for the owner before creating one ([`setup.md`](setup.md), section 1).
- Half-done work, or work whose checks fail, is not committed as if it were done: a branch of its
  own with "unfinished" in the subject, or left uncommitted and reported. Step 6 asks about pushing that branch.
- Never push to the release branch unless the owner asked for a release.

## 5. Update the plan, memory and any ADRs in one commit and push it

- **The plan:** record verified work and findings (those from a request to explain, review or
  plan only if asked). Rewrite only the next-session list, pointing to the plan's items, with "Written <YYYY-MM-DD>" (adding ", on <machine>" only in a private repository), first task,
  owner decisions pending and uncommitted or unpushed work with reasons. Keep each deferred task's full
  scope, timing or trigger and evidence together. Cite the revision checked and recheck stale
  findings before acting.
- **Keep everything the next session must still obey**: the owner's instructions, decisions,
  refusals and conditions, and any approval still open, with exactly what it covers. Only the
  account of what happened may be shortened. A secret or someone's personal detail is never
  copied: name where it is kept instead, if that is safe to say.
  - In a private repository (step 4), copy the owner's words exactly, but leave out a remark about a
    person that the instruction does not need.
  - In a public one, use neutral words with the same scope and conditions. Leave out private
    repositories, machine names, private paths, unannounced plans, private reasons and candid remarks,
    in everything this step writes. If the next session needs something that cannot be said safely, the plan
    puts the affected work on hold until the owner has been asked. Say what kind of thing was
    left out, and whether visibility was unclear, in the report, never in the repository.
- **The memory file:** what a later session needs that no other document records (an
  instruction or lesson). Follow its rules and correct what turned out wrong. With
  product code keep only process decisions and their reasons under "Decisions".
  Otherwise keep all decisions and their reasons there.
- **With product code**, record each architectural decision as "Documents" says, by default in `docs/decisions/`
  by title as Proposed, or Accepted if the owner said it is decided ([Set up](setup.md), section 2).
- **On a release day**, do this before the release's merge (for an urgent fix, once it is
  brought back), so the working and release branches end the session the same except for
  hotfixes, the next release's notes and anything found after the merge. Add that to the plan
  once the merge is brought back.
- **Lessons about the method** follow [Learning](learning.md). Outside Pitcrew show
  the owner the full anonymised "Skill gap" title, body and public address. Post only
  after a yes. Report the link or say it is pending. In Pitcrew report the commit.
  Trials report only. Security problems go through private vulnerability reporting.
- If the session's work concerns a sibling, open its issue ([`working-rules.md`](working-rules.md),
  "Issues between repositories"); comment on and close the incoming issues this session
  settled, once that work is pushed.

## 6. Report

What was done; the commits pushed or held, with their hashes; which workers ran and what each did;
what is left and where it is written down; and anything that could not be cleaned up.

**If the pushes wait for that question**, saying so is not enough: end the report with
the question itself ([Commits](working-rules.md#commits)). On a yes, take out of the plan what the push makes
untrue, push, then finish what waited for it in steps 3 and 5. Offer the other preferences once it
is answered.

**If unfinished work is on a branch of its own**, end with one question: may I push `<branch>` as a
backup? If the question about pushing without asking is open, ask that one first, and this one after its
answer, before the other preferences. Push only on a yes to this question. Then correct the plan and push it
as in step 5.
