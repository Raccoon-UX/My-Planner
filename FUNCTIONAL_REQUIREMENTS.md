# Functional requirements — 2027 My planner

## 1. App shell and onboarding
- Render all primary navigation destinations and preserve the selected state.
- On first run, show setup for name, currency, daily water target, colour theme and initial habit selection.
- Allow setup choices to be edited later from Me.
- Provide a separate sample planner experience. Sample data must be isolated from the user's actual data.

## 2. Today
- Show a daily completion score based on enabled tracking categories and progress against configured targets.
- Allow date navigation through the seven-day strip.
- Quick-add should accept a simple task or an event with date/time when parseable; otherwise add a to-do.
- Support daily priorities (top three), to-do completion, food checklist and journal prompt.
- Water: add configured glass/bottle amounts, undo the most recent addition and show progress against target.
- Sleep: set bedtime and wake time; calculate duration; allow the dial interaction if practical.
- Move: increment/decrement steps and active minutes; allow exact value entry.
- Reading: increment/decrement pages and show target progress.
- Mood, energy and stress: save daily ratings.
- Supplements: manage a list and mark each item taken for the day.
- Breathe: provide a working guided breathing cycle and selectable breathing pattern.
- Study: start/pause/stop focus timer and log completed minutes.
- People I love and Days without: allow records to be added, edited and removed.

## 3. Calendar
- Week and month views with previous/next navigation and a Today shortcut.
- Create, edit and delete events; support event category, date and optional time.
- Support recurring weekly/yearly events and per-date skips where the reference provides them.
- Include birthdays from People I love and exam/deadline entries where applicable.
- Weekly goals, weekly reflection and weekly metric summary.

## 4. Goals
- Create, edit, delete and complete goals.
- Support optional area/category, why/description, target/current values, units and milestone steps.
- Provide suggested starting goals.
- Life wheel: rate the eight life areas and show the visual wheel.
- Vision: editable text/vision content.

## 5. Habits
- Create, edit and delete habits.
- Set active weekdays / schedule.
- Mark completion by date and show streaks/consistency.
- Provide suggested habit ideas.
- Month navigation and a clear completion matrix.

## 6. Study
- Working focus timer with duration presets (15, 25, 50, 90 minutes), start, pause, resume and stop.
- Log study time by subject; support manual time entry.
- Create and manage subjects/topics.
- Add exam/deadline items and show upcoming items/countdown.
- Show recent study history and target progress.

## 7. Health
- Track daily water, sleep, steps, active minutes and mood.
- Show 30-day summaries/trends and mood/sleep relationship where enough data exists.
- Manage supplement reminders/check-offs.
- Display a concise disclaimer that this is a personal log, not medical advice.

## 8. Money
- Add/edit/delete income and expense entries with amount, category, date and optional note.
- Show came in, went out and left over totals.
- Manage budgets, savings pots/goals and recurring bills/subscriptions.
- Mark bills paid and show monthly entries.
- Respect the selected currency and locale formatting.

## 9. Journal
- Save daily “one good thing” and freeform reflection.
- Browse entries by date and search journal text.
- Create/edit/delete notes.
- Create/edit/delete lists and add/check/remove list items.

## 10. My year
- Display a day-by-day year grid grouped by month.
- Provide score, mood, water, sleep, study and habits modes as supported by the reference.
- Show year totals and achievement medals with progress.

## 11. Me / preferences / data safety
- Edit planner name, currency and week-start day.
- Select any of the seven themes: Berry, Marigold, Lagoon, Forest, Cobalt, Paper, Blush.
- Configure daily targets: water, glass, bottle, sleep, steps, active minutes, study minutes and pages.
- Toggle which cards appear on Today.
- Export a complete backup and restore from a backup file or pasted backup text.
- Start over only after a clear confirmation.
- Store locally in the browser by default; clearly explain that data is device/browser-local.

## Data and reliability
- Persist all meaningful user changes immediately or with a short safe debounce.
- Handle malformed backup data without corrupting current data.
- Avoid data loss when switching between sample and real planner.
- Use stable IDs for user-created records.
- Handle empty states and missing values gracefully.
