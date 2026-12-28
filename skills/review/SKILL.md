---
name: review
description: Verify that an implementation meets every criterion of a plan from docs/plans, with evidence for each, and send failures to harness:code to be fixed. Use after implementing a plan.
argument-hint: <plan path>
---

# Review

Plan: $ARGUMENTS

You coordinate the review. You neither review nor fix: the verdict comes from an agent that has not seen how the code was written. Talk to the user in their language.

## Loop

1. Check that the plan has a `base` and is `implemented` or `verified`. If not, stop and say so.
2. Launch the `harness:reviewer` agent, always a new one, in the foreground. Give it only the plan's path, the user's language and, from the second round on, the path of the previous review. Do not tell it how the code was implemented or what you expect it to find.
3. Save its report verbatim as `review-<n>.md` next to the plan, using the next free number.
4. Act on the verdict:
   - **APPROVED:** set `status: verified` and finish.
   - **CHANGES:** invoke the `harness:code` skill with the paths of the plan and the report. Then go back to step 2.
   - **PLAN:** the problem is in the plan. Stop and ask the user.
   - **UNVERIFIABLE:** stop and explain what is missing to be able to check it.

Make at most two rounds of fixes per run. If the review after the second one still does not approve, stop and show what remains. Stop as well if `harness:code` is blocked.

## When finished

Give the verdict, a table with each criterion and its evidence, what was fixed along the way and the non-blocking suggestions.
