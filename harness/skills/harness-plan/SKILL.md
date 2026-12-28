---
name: harness-plan
description: Define a feature before coding it. Finds and asks about missing details, then writes a plan with verifiable criteria and tasks. Use when the user wants to plan, define or specify a change.
allowed-tools: Read Grep Glob Edit(docs/plans/**)
---

# Plan

Input: what the user wants to build, taken from their message.

Turn the request into a plan that one agent can implement and another can verify without having seen this conversation. Do not write production code.

**Write boundary:** while planning, create or edit files only under `docs/plans/`, and do not change anything else through the shell either. In a git repository, take a fingerprint before starting:

```
git ls-files -co --exclude-standard -- ":(exclude)docs/plans" | git hash-object --stdin-paths | git hash-object --stdin
```

Talk to the user and write the plan's prose in the user's language. Keep the template's headings, field names and state values in English.

## 1. Investigate

Read the related code, conventions and tests. Never ask what the repository can answer.

## 2. Ask about what is missing

Look for gaps in the request:

- Functional: edge cases, errors, validation, permissions, states and transitions, existing data.
- Non-functional: performance, security, concurrency, observability, compatibility.
- Scope: what seems included but might not be.
- Contradictions with the current code or within the request itself.

Ask the user only questions whose answer changes what gets built, and include a recommended option. Ask first the questions that others depend on, and repeat while answers open new gaps. If there are no real doubts, do not ask.

Decide minor details yourself and record them under "Assumptions". If you cannot ask, list the doubts under "Open questions" and leave the plan as `draft`.

## 3. Write the plan

Save it to `docs/plans/<slug>/plan.md` following [assets/template.md](assets/template.md).

- **Criteria:** each one describes observable behavior and how to check it. "Must be fast" is not valid; "p95 under 200 ms with 50 concurrent requests" is. Include only the non-functional criteria that matter for this change, and ask for figures instead of inventing them.
- **Tasks:** split only when it helps. A small change is a single task. Shared pieces (types, interfaces, migrations) go in an earlier task that the others depend on.
- Two tasks can run in parallel only if they share no files and no package or compilation module. If they do, merge them or declare the dependency.

Before showing it, check that every criterion is covered by a task, that no task does something no criterion asks for, and that there are no circular dependencies.

## 4. Ask for approval

Take the fingerprint again. If it changed, tell the user which files changed before going on; do not revert them, since the changes may be theirs.

Summarize the criteria, assumptions and tasks in the chat, with the plan's path. Ask whether to approve and implement, only approve, or make changes. A plan with open questions cannot be approved.

- **Approve and implement:** set `status: approved`, run the `harness-code` skill with the plan's path and, if it finishes without blockers, run `harness-review` with the same path.
- **Only approve:** set `status: approved` and stop.
- **Changes:** apply them and ask for approval again.
