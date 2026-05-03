---
name: new-feature
description: >
  Triggers the full council review workflow before implementing any new feature.
  Runs Architect → Security → Backend/Frontend Lead → Code → Code Reviewer
  in sequence. Use this for every feature request, no matter how small.
invocation: user
agent: orchestrator
---

# New Feature Workflow

You have been invoked with `/new-feature`. Hand off immediately to `@orchestrator` with the full feature request below.

The orchestrator will run the complete council workflow:
1. Architecture review (blocking gate)
2. Security review (blocking gate)
3. Implementation planning (backend + frontend leads)
4. Code writing (only after council approval)
5. Code review (blocking gate)
6. Completion report

**Feature request:** $ARGUMENTS

Do not write any code yourself. Spawn `@orchestrator` now.
