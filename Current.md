# Current — 2027 My Planner rebuild

## Goal
Recreate the supplied **2027 My planner** as a polished, fully working, responsive web application. The supplied HTML is the closest thing to the source of truth for structure and behaviour; the Markdown is a short content outline; the PDF is the visual reference. Match the reference closely first. You may improve execution quality, responsiveness, accessibility, consistency and small UX details, but do not redesign the product or remove/change its identity.

## Reference files (all supplied by the user)
1. `2027 planner (Copy).html` — primary implementation reference. It is a self-contained HTML/CSS/JavaScript app with embedded styles, icon paths, page templates, interactions and browser-local persistence. Study it before coding; do not treat it as merely a screenshot.
2. `2027 planner (Copy).md` — concise content and feature outline. Use it to cross-check the labels and planner sections.
3. `planner_merged.pdf` — 12-page visual reference showing the app screens. Use it to match layout, spacing, hierarchy, proportions and appearance. **Yes, use this PDF too**; it is valuable for visual matching, especially because the HTML source is long and the Markdown omits layout details.

## Product identity and visual direction
- Product name: **2027 My planner**.
- A calm, minimal, friendly personal life dashboard / planner.
- Light paper-like background; soft grey surfaces; white cards; thin subtle borders; generous rounded corners; restrained shadows; dark near-black primary buttons and selected navigation states.
- Typography is rounded, modern and highly legible (the reference embeds a Gabarito Variable font).
- Small line icons; pill-shaped chips and controls; large, clear numbers for progress and timers.
- Default reference look is neutral/paper, while the profile/settings page offers seven colour themes: Berry, Marigold, Lagoon, Forest, Cobalt, Paper and Blush.
- Desktop: persistent vertical left navigation, top utility/header area, spacious main content. Dashboard uses a three-column card layout where space permits.
- Tablet/mobile: reflow cards cleanly; mobile navigation becomes a bottom bar; no horizontal page overflow. Preserve usability for dense calendar/habit-grid content.

## Main navigation / pages
- Today
- Calendar (week and month modes)
- Goals (Goals, Life wheel, Vision)
- Habits
- Study
- Health
- Money
- Journal (Days, Notes, Lists)
- My year
- Me (profile, preferences, targets, visible Today cards, backup/reset)

## Today dashboard cards
- My day / quick-add event or task
- Sleep tracker (time inputs and draggable dial)
- Move (steps and active minutes)
- Supplements
- Reading (page counter)
- Breathe (guided breathing; selectable pattern)
- Top three priorities and to-dos
- Habits
- Food checklist
- Money spent
- Journal prompt / reflection
- Water tracker (glass/bottle quick-add, target and undo)
- Mood, energy and stress check-in
- Study focus timer
- People I love
- Days without
- Daily completion score / progress ring and week strip

## Important behaviour visible in source
- Data is stored locally in the browser using `localStorage`; it is not a server-backed account system. Preserve local-first privacy and persistence unless the user explicitly asks for a backend.
- The app includes onboarding/setup, a sample/demo planner mode, user settings, theme selection, configurable daily targets, show/hide Today cards, backup export, restore and start-over/reset.
- Calendar supports week/month views, quick-add parsing for tasks/events, event categories, recurring events and birthdays.
- Goals include suggested starting goals, progress, steps and a life-wheel/vision area.
- Habits include configurable schedules, completion tracking, streaks and ideas.
- Study includes a focus timer, subjects/topics, manual time logging and exam/deadline items.
- Health includes water, sleep, steps, active minutes, mood, trends and supplements. Keep it as a personal log, not medical advice.
- Money includes income/expense entries, categories, budgets, savings pots and bills/subscriptions.
- Journal supports daily reflection, searchable entries, notes and custom lists.
- My year includes a year-at-a-glance daily grid, year statistics and achievement medals.

## Non-negotiable instructions
1. Inspect all three reference files before implementation. Do not start by inventing a different UI.
2. Reproduce the screens and sections shown in the PDF, including the dashboard, calendar, goals, habits, study, health, money, journal, My year and Me pages.
3. Preserve the labels and overall information architecture from the HTML/Markdown. Avoid adding unrelated features or changing the planner's scope.
4. Every visible control must work. No dead buttons, fake links, placeholder-only sections or decorative controls that imply functionality.
5. Persist user changes across refreshes. Backup and restore must actually work and validate imported data safely.
6. Keep sample/demo data separate from real user data. A sample mode must never overwrite the user's planner.
7. Use realistic empty states and helpful microcopy; do not label the real product or actual dashboard as “Demo”. The sample mode may be called “Sample planner” only within its clearly isolated sample state.
8. Match the reference's restrained visual style. Improvements should be refinements, not a new design direction.
9. Build responsive layouts and test desktop, tablet and mobile.
10. Do not stop after rendering the first screen. Implement and verify the full navigation and core workflows.

## Definition of done
A user can set up the planner, navigate every page, add/edit/delete planner data, track daily metrics, use the calendar and study timer, review progress, change settings/themes, export a backup and restore it. The visual result should be recognisably the supplied planner, with cleaner responsive behaviour and consistent polish.
