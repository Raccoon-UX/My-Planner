# Design specification — 2027 My planner

## Reference hierarchy
- HTML: behaviour, exact content, labels, data shape and interaction reference.
- PDF: visual appearance and page composition reference.
- Markdown: content inventory / quick cross-check.

## Layout
### Desktop
- Full-height app shell with a narrow fixed/sticky left rail.
- Left rail contains “2027”, “My planner” (or user's planner name), and icon + label navigation.
- Main content starts with a slim top utility row and generous horizontal breathing room.
- Use a 3-column responsive card grid on the Today page; other pages use 2-column or full-width sections as shown by their content.
- Cards align to a consistent radius, border, padding and heading baseline.

### Tablet and mobile
- Collapse the side rail into a bottom navigation bar on narrow screens.
- Stack cards into two columns on medium widths and one column on small screens.
- Calendar week grid should have a mobile-friendly agenda/list fallback; month cells remain tappable.
- Habit matrix and other genuinely wide data may scroll inside their own container, never across the entire page.
- Respect safe-area insets and provide comfortable touch targets.

## Visual tokens (approximate from reference; refine against PDF)
- Background: warm/off-white or very light neutral.
- Card: white / near-white.
- Secondary surface: pale grey.
- Text: near-black; muted text medium grey.
- Border: subtle light grey, 1px.
- Primary action: near-black fill with white text.
- Accent: selected theme colour, used sparingly for progress and highlights.
- Corners: large rounded cards (roughly 18–24px); pill controls fully rounded.
- Spacing: consistent 8px rhythm; roomy card padding.
- Typography: rounded sans-serif, close to Gabarito; strong large page headings, compact card titles, readable helper text.
- Icons: small, consistent outline/line icons.

## Screen-by-screen visual checklist
- [ ] Today: greeting/date, daily progress ring, seven-day strip, quick-add bar, balanced dashboard cards.
- [ ] Calendar: date navigation, Today control, Week/Month toggle, event chips, week time grid, weekly goals and review/summary.
- [ ] Goals: Goals/Life wheel/Vision tabs, suggested goals, goal cards and progress.
- [ ] Habits: month navigation, habit list/grid, streak and consistency panel, suggested habit chips.
- [ ] Study: timer card, duration presets, start/pause/stop, upcoming exams/deadlines, subject/time summary and recent activity.
- [ ] Health: 30-day water/sleep/steps/active-minute/mood visualisations, mood-sleep relationship and supplements.
- [ ] Money: income/outflow/remaining summary, spending categories, budgets, savings goals, bills/subscriptions and entries.
- [ ] Journal: Days/Notes/Lists tabs, daily prompt/reflection, search, notes and checklist lists.
- [ ] My year: daily pixel grid by month, year totals and 12 achievement medals.
- [ ] Me: name, currency, week start, theme palette, daily targets, Today card visibility, backup/restore and sample/reset actions.

## Quality improvements allowed
- Make typography, alignment, spacing, card heights and responsive breakpoints more consistent than the reference where needed.
- Improve focus states, keyboard navigation, labels, contrast and touch targets.
- Add clear confirmation for destructive actions and validation/error feedback.
- Improve chart empty states and mobile data presentation.
- Keep animations subtle, purposeful and reduced-motion friendly.
- Do not add gradients, glassmorphism, neon colours, oversized illustrations or unrelated dashboard widgets.
