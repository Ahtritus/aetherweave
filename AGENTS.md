# Working on Aetherweave

## Start a session

1. Read [STATUS.md](STATUS.md) for the active task, evidence and first action. Open the matching checkbox and dependencies in [PLAN.md](PLAN.md).
2. Read [GAME-BIBLE.md](GAME-BIBLE.md) and the relevant [magic rules](design/MAGIC.md), [lexicon](design/LEXICON.md) or [presentation spec](design/PRESENTATION.md). The user's latest direction takes precedence. Record a new design decision in the owning spec when it changes future work.
3. Check `git status --short` and inspect the current implementation. Preserve unrelated user work. Reconcile a stale handoff against the checklist, working tree and actual test results. For a development session, start the next ready unchecked item unless the user names another. For a review or planning request, deliver the requested review or plan.
4. Write the active checkbox ID and intended check in STATUS when starting implementation. If the item spans sessions, list a smaller next action and resume that item.

## Implement and verify

For work on the compiler, field properties, Grimoire preview or generated spell artwork, read the [procedural spell engine contract](design/SPELL-ENGINE.md). Extend the reusable operation or visual profile and exercise it through a player-authored expression.

Use the current browser game as the integration point. The two HTML experiment pages are useful for inspection. A feature meant for Book I must work from the game's normal launch flow. Keep existing save fixtures and check legacy behaviour when touching storage, key bindings or recipe execution. Reuse compiler, field and rendering components when their observable behaviour matches the spec.

Run `npm test` in the root (Windows PowerShell can use `npm.cmd test`). Use `npm start` and open the local address on port 8128 for player-facing changes. Dependencies are declared in package-lock.json and can be restored with `npm ci` on a clean checkout. Use a fresh seed for new play and a separate known seed for reload. Record assistance, browser, viewport, seed and exact observed result for visual or interaction checks. Use specific automated fixtures for state, economy, grammar and regressions.

## End or hand off

- Tick the matching box in PLAN only after its acceptance criteria pass. Leave partial items open. Add a new checkbox with a stable ID if a discovery creates genuinely new work.
- Update STATUS in the same change. Include item ID, files or paths, verification commands and results, browser evidence where applicable, outstanding risk and the next ready action. Retain dated previous completion entries. Use a commit reference when one exists.
- If a check is blocked, record what failed, the exact missing dependency, the smallest restart action and any independent ready item. Distinguish an automated run, assisted browser run and unprompted playtest.
- Keep enduring decisions in the bible or design spec, acceptance criteria in PLAN, and current progress in STATUS. Update README when actual controls or running instructions change. PLAN-HISTORY.md, ALDERWICK.md and NEXT-MILESTONE.md are historical prototype material.
