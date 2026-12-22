# Implementation plan

## Phase 1 — inspect and map
1. Read the supplied HTML from top to bottom in logical sections (styles, data model, render templates, actions, forms, event handlers).
2. Review all 12 PDF pages and map each screenshot to the relevant page/module.
3. Create a feature-to-screen checklist before coding.
4. Identify the target stack already present in the project; follow its conventions rather than introducing an unnecessary new stack.

## Phase 2 — foundation
1. Build the app shell, navigation, theme tokens, typography, card primitives, buttons, fields, chips, tabs and modal/dialog patterns.
2. Implement responsive breakpoints and mobile navigation early.
3. Define a versioned local data model and a single persistence layer.
4. Implement onboarding and isolated sample mode.

## Phase 3 — pages and workflows
Implement in this order so the app becomes usable incrementally:
1. Today dashboard and daily records.
2. Calendar week/month, events and quick-add.
3. Habits and goals.
4. Study timer, subjects and deadlines.
5. Health trends and supplements.
6. Money tracking, budgets, savings and bills.
7. Journal, notes and lists.
8. My year visualisation and medals.
9. Me settings, theme, targets, backup/restore and reset.

## Phase 4 — visual refinement
- Compare each page side-by-side with the corresponding PDF page.
- Tune page widths, column proportions, card dimensions, whitespace, typography, line heights, borders, radii and icon sizing.
- Preserve the minimal neutral look and the seven theme options.
- Check responsive states against the same visual hierarchy.

## Phase 5 — verification
- Test every action and form, including add/edit/delete, date navigation, toggles, timer controls, backup/restore and reset.
- Refresh the browser and verify persistence.
- Verify sample mode cannot mutate real data.
- Test at desktop, tablet and mobile widths.
- Check keyboard access, focus visibility, form labels, contrast, console errors and failed network requests.
- Fix all dead controls, overflow, broken calculations and visual regressions before calling the task complete.

## Working rules for the coding agent
- Make changes directly in the existing project; do not create a disconnected mockup unless the project is genuinely empty.
- Reuse existing dependencies where possible. Avoid unnecessary packages.
- Keep code modular and readable; separate data, state/persistence, reusable UI and page-level components.
- Do not hardcode a sample date as the real current date. Use the actual system date for real mode and a fixed date only inside sample mode.
- Do not claim a feature works until it has been exercised in the browser.
- At completion, report what was implemented, what was tested, any known limitations and the exact command to run the app.
