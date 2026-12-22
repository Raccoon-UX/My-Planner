# QA and acceptance checklist

## Visual fidelity
- [ ] App shell, left navigation and header match the reference proportions.
- [ ] Today dashboard cards, ordering, typography and progress ring resemble the PDF.
- [ ] Calendar week and month views match the reference information hierarchy.
- [ ] Goals, Habits, Study, Health, Money, Journal, My year and Me pages are all present.
- [ ] Seven theme options work and retain legible contrast.
- [ ] Desktop layout has no awkward gaps or inconsistent card widths.
- [ ] Tablet and mobile layouts have no horizontal page overflow.

## Functional tests
- [ ] First-run setup saves correctly.
- [ ] Navigation and page tabs work.
- [ ] Daily records save and remain after refresh.
- [ ] Quick-add creates the correct task/event.
- [ ] Water add and undo work.
- [ ] Sleep duration handles overnight sleep correctly.
- [ ] Steps, active minutes and reading counters work.
- [ ] Mood, energy, stress and food checkboxes persist.
- [ ] Top-three priorities and to-dos can be completed.
- [ ] Habits can be scheduled and checked on the correct days.
- [ ] Calendar event creation/edit/deletion and recurrence work.
- [ ] Goals and milestones update progress correctly.
- [ ] Study timer start/pause/resume/stop and manual logging work.
- [ ] Money totals, category entries, budgets, savings and bills calculate correctly.
- [ ] Journal, notes, search and lists work.
- [ ] My year totals and medals respond to logged data.
- [ ] Settings, targets and card visibility persist.
- [ ] Backup exports; restore accepts valid data and rejects invalid data safely.
- [ ] Reset requires confirmation.
- [ ] Sample mode is isolated from real data.

## Technical checks
- [ ] No uncaught console errors.
- [ ] No broken routes or missing assets.
- [ ] No dead buttons or inert controls.
- [ ] Keyboard focus is visible; fields have labels.
- [ ] Touch targets are comfortable on mobile.
- [ ] Reduced-motion preference is respected.
- [ ] Data survives reload and browser restart in the same browser profile.
