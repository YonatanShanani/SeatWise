---
name: review
description: >
  Runs Architect and Code Reviewer on existing code or a specified path.
  Use for reviewing PRs, existing features, or any code you want audited
  without triggering the full new-feature workflow.
invocation: user
---

# Review Workflow

You have been invoked with `/review`. Review the code at the path or scope specified in `$ARGUMENTS`. If no path is given, review the most recently modified files.

## Steps

### 1 — Scope
Identify what is being reviewed:
- If a path is given: read all files at that path
- If "last changes" or no argument: run `git diff HEAD~1` to find recent changes
- Announce: "Reviewing: [files/scope]"

### 2 — Architecture Consistency Check
Spawn `@architect` to verify:
- Does the existing code match the project structure in CLAUDE.md?
- Are there any design-level issues worth flagging?
- Is the API contract what you'd expect for this feature?

### 3 — Code Review
Spawn `@code-reviewer` to review the code for:
- Logic correctness and edge cases
- Error handling completeness
- Test coverage
- Code quality and conventions

### 4 — Report
Produce a combined review report:

```
## Review Report

### Scope
[What was reviewed]

### Architecture Assessment
[Findings from Architect]

### Code Review Findings
[Findings from Code Reviewer — Blocking / Warnings / Suggestions]

### Overall Verdict
APPROVED / CHANGES REQUIRED
```

**Scope:** $ARGUMENTS
