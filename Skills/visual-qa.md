---
name: visual-qa
description: >
  Runs a Visual QA screenshot comparison loop for the specified page.
  Compares Screenshots/reference/<page>.png against a freshly captured
  Screenshots/current/<page>.png. Iterates until the similarity score
  reaches 8/10 or above, then marks the UI task complete.
invocation: user
---

# Visual QA Skill

You have been invoked with `/visual-qa`. Run the Visual QA loop for the page specified in `$ARGUMENTS`.

**Page:** $ARGUMENTS

---

## Step 1 — Validate Reference Screenshot

Check that `Screenshots/reference/<page>.png` exists (where `<page>` is derived from `$ARGUMENTS`, lowercased and hyphenated, e.g. `seat-map`, `checkout`, `reservations-table`).

If the reference screenshot does not exist:
- List all files currently in `Screenshots/reference/` and `Screenshots/`.
- Inform the user which reference screenshots are available.
- Stop and ask the user to place the reference screenshot before running `/visual-qa` again.

---

## Step 2 — Capture Current Screenshot

Instruct `@frontend-lead` to:
1. Confirm the dev server is running (`npm run dev` in `frontend/`). Start it if not.
2. Navigate to the specified page in the browser.
3. Wait for any loading states to resolve.
4. Take a full-page screenshot.
5. Save it to `Screenshots/current/<page>.png` (create the `current/` directory if needed).

---

## Step 3 — Run Visual QA Comparison

Spawn `@visual-qa` with:
- `reference`: `Screenshots/reference/<page>.png`
- `current`: `Screenshots/current/<page>.png`
- `page`: the page name
- `iteration`: the current iteration number (start at 1)

Print a one-line status after each iteration:
```
[Iteration N] Score: X/10 — PASS / ITERATE
```

---

## Step 4 — Evaluate and Decide

**If score ≥ 8 (PASS):**
- Print the full gap report.
- Report success to the user: `Visual QA PASSED (X/10) — <page> is complete.`
- Stop the loop.

**If score < 8 (ITERATE):**
- Read the gap report carefully.
- Apply all listed fixes to the frontend code. Address every `[ ]` item before re-capturing.
- Increment the iteration counter.
- Return to Step 2.

---

## Escalation

If the score has not reached 8 after **5 iterations**:
- Print the final gap report in full.
- Stop iterating.
- Ask the user: "The score after 5 iterations is X/10. Should I continue, accept this state, or reprioritize the remaining gaps?"

---

## Summary Format (final output)

```
## Visual QA Complete — <page-name>

**Final score:** X/10
**Iterations:** N
**Verdict:** PASS / ESCALATED

### Remaining gaps (if any)
- [ ] ...
```
