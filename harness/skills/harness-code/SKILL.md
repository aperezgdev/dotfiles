---
name: harness-code
description: Implement an approved plan from docs/plans, or fix the findings of a review of that plan. Only implements; does not redefine requirements or review itself. Use when an approved plan is ready to be coded.
---

# Code

Input: the path of the plan and, when fixing, the path of the review.

Implement what the plan says and nothing else: no extra features, unrelated refactors or scope changes. Do not commit or start the review. Talk to the user in their language.

## Before starting

- Read the whole plan. If it is not `approved` and you were not given a review, stop and say so.
- If `base` is empty, check `git status`. If there are uncommitted changes outside the plan's folder, ask what to do with them, because the review would mix them with yours. Then store the output of `git rev-parse HEAD` in `base`.

## Implementation mode

Go through the tasks respecting their dependencies.

- **By default, implement them yourself**, one at a time.
- **In parallel**, only if your environment supports subagents and at least two tasks are ready, sizeable and share no files or packages. Launch one subagent per task, at most three at a time, all in the same working directory. If you doubt they are independent, run them serially.

Each subagent gets the plan's path, its task ID and these rules: read the plan, touch only its task's files, run no git commands that modify the repository, launch no other agents, run its task's verification, and return the changed files, the result and any blocker.

Wait for every subagent in the batch to finish: `code` is not done, and the review cannot start, while any is still running. Then check the changes and verifications yourself before the next batch. Write the tests the criteria call for along with the code.

## Fix mode

If you are given a review, fix only its blocking findings. Fix the cause: do not weaken tests or criteria to make them pass.

## If the plan does not fit

If the plan is contradictory, impossible or missing an important decision, stop, explain the problem and propose the change. Do not improvise or edit the criteria. Make minor deviations, such as a needed extra file, and report them.

## When finished

Run the global verification. If it passes, set `status: implemented`. Report the tasks done, the actual verification results and any deviations. If something fails and you cannot fix it, say so and leave the status unchanged.
