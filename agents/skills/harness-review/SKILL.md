---
name: harness-review
description: Verify that an implementation meets every criterion of a plan from docs/plans, with evidence for each, and send failures to harness-code to be fixed. Use only when the user explicitly asks to review a plan's implementation, or when the harness-orchestrator agent continues after harness-code; otherwise never start it on your own when the code is finished.
allowed-tools: Read Grep Glob Edit(docs/plans/**)
---

# Review

Input: the path of the plan.

You coordinate the review. You neither review nor fix: the verdict comes from a reviewer that has not seen how the code was written. Talk to the user in their language.

**Write boundary:** the only thing you may edit is the `status` of the plan. Do not save the review to a file: it is delivered in the chat. Code changes belong to `harness-code`.

## Loop

1. Check that the plan has a `base` and is `implemented` or `verified`. If not, stop and say so.
2. Take a fingerprint of the project:

   ```
   git ls-files -co --exclude-standard | git hash-object --stdin-paths | git hash-object --stdin
   ```

   Then launch a new subagent with a clean context and wait for it to finish. Use the `harness-reviewer` agent if your environment has it, or a general-purpose subagent otherwise. It must be able to read files and run commands such as the tests. If you can restrict its tools, leave out the ones that edit files. Give it only:
   - the absolute path of [references/reviewer.md](references/reviewer.md), with the order to read it first and follow it exactly;
   - the path of the plan and the user's language;
   - from the second round on, the blocking findings of the previous review, copied verbatim.

   Do not tell it how the code was implemented or what you expect it to find.
3. Take the fingerprint again before writing anything. If it changed, the reviewer or its verifications modified the project: the report is not valid. Stop and show the user which files changed, without reverting them.
4. Show the user the verdict and the blocking findings of this round, with their ID, location and scenario.
5. Act on the verdict:
   - **APPROVED:** set `status: verified` and finish.
   - **CHANGES:** run the `harness-code` skill with the plan's path and the blocking findings, copied verbatim. Then go back to step 2.
   - **PLAN:** the problem is in the plan. Stop and ask the user.
   - **UNVERIFIABLE:** stop and explain what is missing to be able to check it.

Make at most two rounds of fixes per run. If the review after the second one still does not approve, stop and show what remains. Stop as well if `harness-code` is blocked.

## Without subagents

If your environment has no subagents, the clean context has to be a new session:

- If this session wrote or fixed the code, do not review it. Ask the user to run this skill in a new session.
- Otherwise, follow [references/reviewer.md](references/reviewer.md) yourself and act on the verdict. After a round of fixes, ask for a new session to review again, and give the user the findings to paste there.

## When finished

Give the verdict, a table with each criterion and its evidence, what was fixed along the way and the non-blocking suggestions.
