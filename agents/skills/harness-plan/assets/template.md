# Plan template

Omit empty sections, except "Out of scope".

````markdown
---
status: draft           # draft | approved | implemented | verified
base:                   # starting commit; filled in by harness-code
playbooks: []           # reserved; not used yet
---

# <Title>

## Goal
What problem it solves and for whom, in two or three sentences.

## Functional criteria
- **F-01**: <observable behavior>
  - Verify: <specific test, command or check>

## Non-functional criteria
- **NF-01**: <measurable property>
  - Verify: <how it is measured>

## Out of scope
- <what will not be done>

## Design
Decisions the implementer must respect: components, contracts, data model and errors.

## Assumptions
- <minor decision made without asking>

## Open questions
- <only while the plan is a draft>

## Tasks

### T-01: <goal>
- Covers: F-01
- Depends on: none
- Files: `path/a.go`, `path/a_test.go`
- Verify: `<command>`
- Complex: <reason; only for tasks that need a more capable model>

## Batches
Only with four or more tasks.
1. T-01
2. T-02, T-03 (parallel)
3. T-04

## Global verification
- `<build, test and lint commands for the whole project>`
````
