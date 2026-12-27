---
name: sittella-workflow-design
description: Implement a UI change using design-system tokens and live browser measurements.
user-invocable: false
---

# Design workflow

1. Use `design_system` first to identify existing components, variants, tokens, and drift. Inspect the actual UI with `ui_probe` for computed styles, rectangles and overflow. Use marked elements or focused crops only when they add spatial evidence. Don't introduce a raw color or pixel value where an appropriate token exists.
2. Reuse the active registered worktree, creating one before edits when isolation is needed. Keep scope narrow and changes small. Use `ask_questions` for questions or consent, especially significant edits, scope changes or visual baselines; changing a baseline requires explicit consent. Bound project-local builds and dev servers, describe commands and clean up temporary processes.
3. Read `chrome` accessibility snapshots first; scope the locator to the component. Use the exact selector or ref reported when the user selects an element. Capture default, hover, focus and active states together when interaction matters. For motion, capture multiple frames and cite the timing and change measurements you used. Request full pixels only when needed. Don't infer a state or animation from a single static screenshot.
4. Verify with `visual_diff` and `contrast_audit` and report measured results, limitations and any unexamined states. Preserve existing behavior, accessibility, responsive layout and themes unless explicitly changing them. If the audit scans no elements or resolves no token files, fix the measurement and rerun it; don't count it as a pass. If authorized, land after checks and review using the registered workflow unless a retained branch/PR was requested. For target integration, preserve unrelated work, stage only resolved intended paths and reverify. Don't push unasked or force a blocked merge.

Example: Measure spacing and keyboard focus on a local toolbar button, then compare the result against the existing spacing and focus tokens.

## Shipped mode instructions

[Mode prompt](references/prompt.md)

## Capability guides

- [sittella-browser-visual-qa](../../capabilities/sittella-browser-visual-qa/SKILL.md)
- [sittella-workspace-files](../../capabilities/sittella-workspace-files/SKILL.md)
- [sittella-shell-processes](../../capabilities/sittella-shell-processes/SKILL.md)
- [sittella-git](../../capabilities/sittella-git/SKILL.md)
- [sittella-agents](../../capabilities/sittella-agents/SKILL.md)
