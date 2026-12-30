# Releasing, and undoing a release

**Only the owner asks for a release.** Follow "Project specifics". Normally the working
branch goes into the release branch. For an urgent fix use the exception below.

**For deployment alone**, identify the already approved release and read "After release".
Show the target and wait for the owner's deployment approval or hand off to the named
operator. Use the approved artifact. Follow only the deployment and live checks
in step 7. Skip the merge, tagging, publication and changelog work.

## Before: what the owner reviews

Fetch and verify the remote release tip. List what changed since the last release,
from the plan and `git log origin/<release>..<local head id>`. Use the working branch unless
releasing a hotfix. In the owner's terms, say what users and the public will notice,
what could break integrations (APIs, webhooks, data formats) and what is left out.
Give the results of paid or slow checks. **Wait for the owner's decision.** Asking
for a release starts the review. The merge needs separate approval.

## The release

1. **Update the plan and memory on the working branch** before the merge
   ([End session](end-session.md), step 5), never on a hotfix branch, and for an urgent fix
   only after step 8.
   Prepare any version and notes on the branch being released.
2. **The checks run on the exact commit being released**, all of those in "Project
   specifics" the release calls for, not only the last change's.
   For a package, list the files it would contain with the tool that builds it (for example
   `npm pack --dry-run`, which also runs its pack scripts). Secrets, local settings and the repository's own
   plan, memory, agent files and decision records stay out, unless the owner has said to ship those documents.
   If stored data changes (a schema or file format), run the previous version against
   a copy of the new data before merging to check that undo is safe (borrowed, not yet tried).
3. **Push the checked head** to its own branch under [Commits](working-rules.md#commits),
   including the first push of a hotfix. Verify the remote head matches.
   **Open a pull request** with the list above, in a public repository without the private
   details in [End session](end-session.md), step 5. Name both branches explicitly:
   `gh pr create -R <owner>/<repo> --base <release> --head <head> --title '<title>' --body-file <file>`
   (without a terminal it fails if the title or body is missing). Keep GitHub's
   "Automatically delete head branches" off or a merge can delete the working branch.
4. **The reviewer's findings are checked** against the code before anything is changed for
   them; each is fixed, answered, or noted as not holding up, in the pull request.
   An incomplete automatic review is no review. Report it and offer a read-only
   worker. If an expected Copilot review and its
   request are both absent from the timeline well past the usual delay, request it
   once (`gh pr edit <n> -R <owner>/<repo> --add-reviewer "@copilot"`). If still absent, report the gap
   and any error without guessing why. Let the owner choose another review.
   For a last look, try a different agent without the earlier reports. When rounds
   find only smaller points, let the owner choose to stop.
5. **The merge** uses a merge commit. After checks and review, show the owner the full
   head commit id and wait for approval to merge that exact commit. An order given before
   they saw that id ("just push it", "take it down now") starts the work and does not approve
   the commit. Where a tag or publication follows, ask for it in the same question,
   naming the version. If the head changes,
   repeat checks and review. Tell the owner what changed since their approval before
   asking them to approve the new full id. A bot that reviews only when a pull request
   opens misses later pushes.
   If the release branch holds commits the head lacks, check the merged result too.
   If a base change alters that result, show the checked result and renew approval.
   Just before merging, verify the repository, release branch, head branch and approved
   id on the host. Stop on a mismatch. Read the host's merge status and every open
   review thread. Pass the owner's approved full id to the merge command:
   `gh pr merge <n> -R <owner>/<repo> --merge --match-head-commit <approved full head id>`.
   Afterwards, read the pull request back: merged, into the intended branch, with its merge
   commit recorded. If the merge is only queued or not confirmed, stop here and report it as
   pending; steps 6 to 8 wait until it is confirmed.
6. **Siblings are told**: an issue on each sibling repository that describes this one,
   saying what changed for what it describes ("A claim waits for a release"), after searching
   its issues for one already open on the subject ([`working-rules.md`](working-rules.md),
   "Issues between repositories"). Say what still awaits publication.
   Note any of these issues in the plan only after step 8.
7. **Check production** as "After release" specifies. Use only the release workflow.
   Watch any deploy to the end and verify the live result.
   - For a branch deployment, accept only the latest release branch tip, even on reruns.
   - Publication needs the owner's approval, given with the merge or separately.
   - For a tagged release, tag the approved merge. Have the workflow publish the
     approved tag. Verify the tag object and publication. Retry a failed publish on
     the same unchanged tag. Correct bad contents in a new patch version.
   - Flag unpublished changes in the merge summary or through a bot. If the project
     keeps an `[Unreleased]` section, reopen it on the working branch after step 8.
8. **Bring the merge back**. Fetch first, then on the working branch run
   `git merge --ff-only --no-overwrite-ignore <merge>`, the merge commit recorded in step 5, and push under [Commits](working-rules.md#commits).
   Report a failed fetch or fast-forward instead of merging, except for the hotfix below.
   Where Orca is used, detach the merged pull request from the working branch's workspace:
   `orca reference list --worktree <selector>`, then `orca reference remove --worktree
   <selector> <pull request URL>` for each merged one. `orca worktree set --pr null` clears
   only a link set by hand, not those Orca observed in a session (Orca 1.4.310).

## An urgent fix to production

When other work is not ready, branch `hotfix/<name>` from the latest release tip.
It holds only the fix, its test, the version and the release notes, with no database
changes. Use its own pull request and the same checks, review and owner's word.

**While users are affected, do not wait for a slow or rate-limited reviewer.** Have another
agent review the exact commit at once, read-only, for whether it fixes the problem safely.
Tell the owner which review is missing and ask for their approval. After the release, have
the fix reviewed again without the hurry.

As soon as the merge is confirmed, publish as approved and do steps 6 and 7. Then do step 8,
but bring the merge back as below, even where the working branch cannot fast-forward, or the
next release can undo the fix. A real merge replaces ignored files such as `.env`, even with
`--no-overwrite-ignore` (Git 2.56.1), so never make it in your checkout.

1. Fetch. In your checkout, run `git switch --no-overwrite-ignore <working>`, then
   `git merge --ff-only --no-overwrite-ignore origin/<working>`.
2. Run `git worktree add --detach <path> <working>`, where `<path>` does not exist yet and is outside
   every checkout. If it fails, stop: the merge would run in whatever is already there. Then run
   `git -C <path> merge --ff --no-edit <merge>`, the merge commit recorded in step 5. Resolve any conflict in `<path>`, keeping
   the released fix, and commit with `git -C <path> commit -F <file>`.
3. In your checkout, still on `<working>`, run `git merge --ff-only --no-overwrite-ignore <commit>`,
   where `<commit>` is what `git -C <path> rev-parse HEAD` prints.
4. Confirm `git merge-base --is-ancestor <merge> <working>`. Then check and push. A failure that `<working>` already
   had without the fix does not hold this push: report it, and run the checks it hides. A failure the fix brings
   holds it: ask the owner, and do not change the test to get past it. Then remove the temporary worktree and delete the hotfix branch.

If the fetch fails, Git refuses to switch or fast-forward, or step 4's confirmation fails, stop and
report. Keep any temporary worktree and name
its path, so the merge is not lost.

## When a release breaks something

- **Say so plainly at once**, with what is broken and since when.
- **Undo by a new commit, never by rewriting history**: revert the merge
  (`git revert -m 1 <merge>`) from the freshly fetched release tip. If the working branch
  cannot safely start there or later changes intervene, show the difference and agree a
  recovery with the owner. Check the diff and release only the revert by the same process,
  including the owner's approval of its exact commit. Tell them which earlier problem the
  revert brings back and put it in the plan. If the release held other work, that goes too, from
  both branches. Put in the plan: `git revert <the revert commit>` on the working branch, with
  the fix, before the next release.
- **A host's own rollback** (a deploy platform keeping earlier versions) changes production
  outside the release process: prepare it (which earlier version, what it undoes), and use
  it only on the owner's word, unless their written incident rules already allow it; then
  check production and bring the release branch back in line with what runs.
- **Fix forward only when the fix is small, understood and checked**; otherwise revert
  first and fix in calm.
- **Record what happened** in the memory file (a lesson) and follow
  [Learning](learning.md) for lessons about the method.
