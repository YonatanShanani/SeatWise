---
name: security-audit
description: >
  Runs a targeted security review on a specific path, feature, or the entire
  codebase. Use before shipping, after adding new endpoints, or whenever
  something feels like it needs a dedicated security pass.
invocation: user
---

# Security Audit Workflow

You have been invoked with `/security-audit`. Run a focused security review on the scope specified in `$ARGUMENTS`. If no argument is given, audit the entire `backend/` and `frontend/src/` directories.

## Steps

### 1 — Scope
Identify what is being audited:
- If a path is given: read all files at that path
- If no argument: read all backend routes, services, and frontend API service files
- Announce: "Security auditing: [scope]"

### 2 — Security Review
Spawn `@security-reviewer` with the full file contents and this directive:

> This is a targeted security audit of existing code (not a plan). Review for all vulnerabilities — injection, data exposure, insecure configuration, missing validation, and any auth/authorization gaps. Be thorough.

### 3 — Report
Produce a final audit report:

```
## Security Audit Report

### Scope
[Files and paths audited]

### Blocking Vulnerabilities 🔴
[Must be fixed immediately — do not ship with these]

### Warnings ⚠️
[Security debt — should be addressed in next sprint]

### Hardening Suggestions 💡
[Nice-to-have improvements]

### Overall Status
CLEAN / VULNERABILITIES FOUND
```

If blocking vulnerabilities are found, do not mark anything as done — fix them immediately before continuing.

**Audit scope:** $ARGUMENTS
