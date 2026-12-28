---
name: harness-review
description: Verify that an implementation meets every criterion of a plan from docs/plans, with evidence for each, and send failures to harness-code to be fixed. Use after implementing a plan.
allowed-tools: Read Grep Glob Edit(docs/plans/**)
---

# Review

Input: the path of the plan.

You coordinate the review. You neither review nor fix: the verdict comes from a reviewer that has not seen how the code was written. Talk to the user in their language.

**Write boundary:** edit only files under `docs/plans/`. Code changes belong to `harness-code`.

## Loop

1. Check that the plan has a `base` and is `implemented` or `verified`. If not, stop and say so.
2. Take a fingerprint of the project:

   ```
   git ls-files -co --exclude-standard | git hash-object --stdin-paths | git hash-object --stdin
   ```

   Then launch a new subagent with a clean context and wait for it to finish. It must be able to read files and run commands such as the tests. If you can restrict its tools, leave out the ones that edit files. Give it only:
   - the absolute path of [references/reviewer.md](references/reviewer.md), with the order to read it first and follow it exactly;
   - the path of the plan and the user's language;
   - from the second round on, the path of the previous review.

   Do not tell it how the code was implemented or what you expect it to find.
3. Take the fingerprint again before writing anything. If it changed, the reviewer or its verifications modified the project: the report is not valid. Stop and show the user which files changed, without reverting them.
4. Save its report verbatim as `review-<n>.md` next to the plan, using the next free number.
5. Act on the verdict:
   - **APPROVED:** set `status: verified` and finish.
   - **CHANGES:** run the `harness-code` skill with the paths of the plan and the report. Then go back to step 2.
   - **PLAN:** the problem is in the plan. Stop and ask the user.
   - **UNVERIFIABLE:** stop and explain what is missing to be able to check it.

Make at most two rounds of fixes per run. If the review after the second one still does not approve, stop and show what remains. Stop as well if `harness-code` is blocked.

## Without subagents

If your environment has no subagents, the clean context has to be a new session:

- If this session wrote or fixed the code, do not review it. Ask the user to run this skill in a new session.
- Otherwise, follow [references/reviewer.md](references/reviewer.md) yourself, save the report and act on the verdict. After a round of fixes, ask for a new session to review again.

## When finished

Give the verdict, a table with each criterion and its evidence, what was fixed along the way and the non-blocking suggestions.
