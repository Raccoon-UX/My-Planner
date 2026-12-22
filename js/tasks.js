import { PRIORITIES } from './constants.js';
import { ctx, now } from './state.js';
import { cl, dt, gap, num, plus } from './utils.js';

const PRIORITY_KEYS = new Set(['high', 'medium', 'low', 'none']);
const FREQ_KEYS = new Set(['daily', 'weekdays', 'weekly', 'monthly', 'custom']);
const UNIT_KEYS = new Set(['days', 'weeks', 'months']);

export const isRecurring = t => !!(t && t.rec && FREQ_KEYS.has(t.rec.freq));

export function normalizeRec(rec) {
  if (!rec || typeof rec !== 'object' || !FREQ_KEYS.has(rec.freq)) return null;
  const freq = rec.freq;
  const interval = Math.max(1, Math.min(365, Math.round(num(rec.interval, 1))));
  const unit = UNIT_KEYS.has(rec.unit) ? rec.unit : 'days';
  const days = Array.isArray(rec.days)
    ? [...new Set(rec.days.map(Number).filter(n => n >= 0 && n <= 6))]
    : [];
  const until = typeof rec.until === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rec.until) ? rec.until : '';
  return { freq, interval, unit, days, until };
}

export function normalizeTask(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.t || '').trim();
  if (!title) return null;
  const subtasks = Array.isArray(raw.subtasks)
    ? raw.subtasks
        .filter(s => s && typeof s === 'object' && String(s.t || '').trim())
        .map((s, i) => ({
          id: typeof s.id === 'string' && s.id ? s.id : `st_${i}_${title.length}`,
          t: String(s.t).trim(),
          d: !!s.d
        }))
    : [];
  const rec = normalizeRec(raw.rec);
  const doneDates = Array.isArray(raw.doneDates)
    ? [...new Set(raw.doneDates.filter(k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k)))]
    : [];
  const skipDates = Array.isArray(raw.skipDates)
    ? [...new Set(raw.skipDates.filter(k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k)))]
    : [];

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : 't_' + Math.random().toString(36).slice(2, 9),
    t: title,
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    done: typeof raw.done === 'string' ? raw.done : '',
    due: typeof raw.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.due) ? raw.due : '',
    time: typeof raw.time === 'string' && /^\d{2}:\d{2}$/.test(raw.time) ? raw.time : '',
    priority: PRIORITY_KEYS.has(raw.priority) ? raw.priority : 'none',
    subtasks,
    rec,
    doneDates,
    skipDates,
    goalId: typeof raw.goalId === 'string' ? raw.goalId : '',
    subjectId: typeof raw.subjectId === 'string' ? raw.subjectId : '',
    noteId: typeof raw.noteId === 'string' ? raw.noteId : '',
    journalDate: typeof raw.journalDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.journalDate) ? raw.journalDate : '',
    pinnedDay: typeof raw.pinnedDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.pinnedDay) ? raw.pinnedDay : '',
    createdAt: num(raw.createdAt, 0)
  };
}

/** Check whether a date matches monthly anchor day, clamping to last day of shorter months (e.g., 31st -> Feb 28). */
function matchesMonthlyDay(anchorKey, targetKey, interval = 1) {
  const a = dt(anchorKey);
  const b = dt(targetKey);
  const monthDiff = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (monthDiff < 0 || monthDiff % interval !== 0) return false;
  const lastDayOfTarget = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate();
  const desiredDay = Math.min(a.getDate(), lastDayOfTarget);
  return b.getDate() === desiredDay;
}

export function isTaskDueOn(task, dateKey) {
  if (!task || !dateKey) return false;
  if (!isRecurring(task)) return task.due === dateKey;

  const anchor = task.due || '2027-01-01';
  if (dateKey < anchor) return false;
  if (task.rec.until && dateKey > task.rec.until) return false;
  if ((task.skipDates || []).includes(dateKey)) return false;

  const diff = gap(anchor, dateKey);
  const freq = task.rec.freq;
  const interval = Math.max(1, num(task.rec.interval, 1));
  const wd = dt(dateKey).getDay();

  if (freq === 'daily') return diff % 1 === 0;
  if (freq === 'weekdays') return wd >= 1 && wd <= 5;
  if (freq === 'weekly') {
    const days = task.rec.days && task.rec.days.length ? task.rec.days : [dt(anchor).getDay()];
    return days.includes(wd);
  }
  if (freq === 'monthly') return matchesMonthlyDay(anchor, dateKey, 1);
  if (freq === 'custom') {
    if (task.rec.unit === 'days') return diff % interval === 0;
    if (task.rec.unit === 'weeks') {
      const days = task.rec.days && task.rec.days.length ? task.rec.days : [dt(anchor).getDay()];
      if (!days.includes(wd)) return false;
      const anchorWeekStart = plus(anchor, -dt(anchor).getDay());
      const targetWeekStart = plus(dateKey, -wd);
      const weeksDiff = Math.round(gap(anchorWeekStart, targetWeekStart) / 7);
      return weeksDiff >= 0 && weeksDiff % interval === 0;
    }
    if (task.rec.unit === 'months') return matchesMonthlyDay(anchor, dateKey, interval);
  }
  return false;
}

export function isTaskDoneOn(task, dateKey) {
  if (!task) return false;
  if (isRecurring(task)) return (task.doneDates || []).includes(dateKey);
  return !!task.done;
}

export function toggleTaskOn(task, dateKey) {
  if (!task) return;
  if (isRecurring(task)) {
    const list = (task.doneDates ??= []);
    const idx = list.indexOf(dateKey);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(dateKey);
    return;
  }
  task.done = task.done ? '' : dateKey;
}

export function skipTaskOn(task, dateKey) {
  if (!task || !isRecurring(task)) return;
  const skips = (task.skipDates ??= []);
  if (!skips.includes(dateKey)) skips.push(dateKey);
  if (Array.isArray(task.doneDates)) {
    task.doneDates = task.doneDates.filter(d => d !== dateKey);
  }
}

export function recLabel(task) {
  if (!isRecurring(task)) return '';
  const { freq, interval, unit, days } = task.rec;
  const W3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (freq === 'daily') return 'Daily';
  if (freq === 'weekdays') return 'Weekdays';
  if (freq === 'weekly') {
    return days && days.length ? 'Weekly · ' + days.map(d => W3[d]).join(', ') : 'Weekly';
  }
  if (freq === 'monthly') return 'Monthly';
  if (freq === 'custom') {
    const singular = unit === 'days' ? 'day' : unit === 'weeks' ? 'week' : 'month';
    return `Every ${interval} ${interval === 1 ? singular : unit}`;
  }
  return '';
}

export function subtaskStats(task) {
  const list = task?.subtasks || [];
  if (!list.length) return { done: 0, total: 0 };
  return { done: list.filter(s => s.d).length, total: list.length };
}

export function sortTasks(list, dateKey = now()) {
  return [...list].sort((a, b) => {
    const ad = isTaskDoneOn(a, dateKey) ? 1 : 0;
    const bd = isTaskDoneOn(b, dateKey) ? 1 : 0;
    if (ad !== bd) return ad - bd;
    const ap = PRIORITIES[a.priority]?.rank ?? 3;
    const bp = PRIORITIES[b.priority]?.rank ?? 3;
    if (ap !== bp) return ap - bp;
    const dueA = a.due || '9999-99-99';
    const dueB = b.due || '9999-99-99';
    if (dueA !== dueB) return dueA.localeCompare(dueB);
    return (a.time || '99:99').localeCompare(b.time || '99:99') || (a.createdAt || 0) - (b.createdAt || 0);
  });
}

export function getTasksDueOn(dateKey, includeCompleted = true) {
  return sortTasks(
    ctx.S.todos.filter(t => isTaskDueOn(t, dateKey) && (includeCompleted || !isTaskDoneOn(t, dateKey))),
    dateKey
  );
}

export function getOverdueTasks(refKey = now()) {
  return sortTasks(
    ctx.S.todos.filter(t => !isRecurring(t) && !t.done && t.due && t.due < refKey),
    refKey
  );
}

export function getTodayQueue(refKey = now()) {
  const seen = new Set();
  const out = [];
  for (const t of ctx.S.todos) {
    const overdue = !isRecurring(t) && !t.done && t.due && t.due < refKey;
    const dueToday = isTaskDueOn(t, refKey);
    const doneToday = !isRecurring(t) && t.done === refKey;
    const pinned = t.pinnedDay === refKey;
    if (overdue || dueToday || doneToday || pinned) {
      if (!seen.has(t.id)) {
        seen.add(t.id);
        out.push(t);
      }
    }
  }
  return sortTasks(out, refKey);
}

export function getUpcomingEntries(refKey = now(), daysAhead = 30) {
  const rows = [];
  for (let i = 1; i <= daysAhead; i++) {
    const k = plus(refKey, i);
    for (const t of ctx.S.todos) {
      if (isTaskDueOn(t, k) && !isTaskDoneOn(t, k)) {
        rows.push({ task: t, date: k });
      }
    }
  }
  return rows;
}

export function getInboxTasks() {
  return sortTasks(ctx.S.todos.filter(t => !isRecurring(t) && !t.done && !t.due));
}

export function getRecurringTasks() {
  return sortTasks(ctx.S.todos.filter(isRecurring));
}

export function getCompletedTasks() {
  return [...ctx.S.todos]
    .filter(t => !isRecurring(t) && !!t.done)
    .sort((a, b) => b.done.localeCompare(a.done));
}

export function taskBadgeCount(refKey = now()) {
  const ids = new Set();
  for (const t of ctx.S.todos) {
    if (!isRecurring(t) && !t.done && t.due && t.due <= refKey) ids.add(t.id);
    else if (isRecurring(t) && isTaskDueOn(t, refKey) && !isTaskDoneOn(t, refKey)) ids.add(t.id);
  }
  return ids.size;
}

export function getLinkedTasks(field, id, includeDone = false) {
  if (!id) return [];
  return sortTasks(
    ctx.S.todos.filter(t => t[field] === id && (includeDone || (!isRecurring(t) ? !t.done : true)))
  );
}

export function clearDanglingLinks(field, id) {
  for (const t of ctx.S.todos) {
    if (t[field] === id) t[field] = '';
  }
}

export function getNextOccurrence(task, fromKey = now()) {
  if (!isRecurring(task)) return task.due || '';
  const limit = task.rec.until ? Math.min(366, Math.max(0, gap(fromKey, task.rec.until) + 1)) : 366;
  for (let i = 0; i <= limit; i++) {
    const k = plus(fromKey, i);
    if (isTaskDueOn(task, k) && !isTaskDoneOn(task, k)) return k;
  }
  return '';
}

export function priorityDot(priority) {
  const p = PRIORITIES[priority];
  if (!p || priority === 'none') return '';
  return `<i class="pdot" style="--p:${p.color}" title="${p.label} priority" aria-label="${p.label} priority"></i>`;
}

export function taskLinkSummary(task) {
  const chips = [];
  if (task.goalId) {
    const g = ctx.S.goals.find(x => x.id === task.goalId);
    if (g) chips.push({ kind: 'goal', label: g.t, view: 'goals', id: g.id });
  }
  if (task.subjectId) {
    const s = ctx.S.subjects.find(x => x.id === task.subjectId);
    if (s) chips.push({ kind: 'subject', label: s.n, view: 'study', id: s.id });
  }
  if (task.noteId) {
    const n = ctx.S.notes.find(x => x.id === task.noteId);
    if (n) chips.push({ kind: 'note', label: n.t || 'Untitled note', view: 'journal', tab: 'notes', id: n.id });
  }
  if (task.journalDate) {
    chips.push({ kind: 'journal', label: 'Journal ' + task.journalDate, view: 'journal', tab: 'journal', date: task.journalDate });
  }
  return chips;
}

export function todayTaskScoreRatio(dateKey = now()) {
  const due = getTodayQueue(dateKey).filter(t => isTaskDueOn(t, dateKey) || (!isRecurring(t) && t.done === dateKey));
  if (!due.length) return null;
  const done = due.filter(t => isTaskDoneOn(t, dateKey)).length;
  return cl(done / due.length);
}
