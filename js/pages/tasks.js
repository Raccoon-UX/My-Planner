import { card, edit, tick } from '../components.js';
import { PRIORITIES } from '../constants.js';
import { ctx, now } from '../state.js';
import {
  getCompletedTasks,
  getInboxTasks,
  getNextOccurrence,
  getOverdueTasks,
  getRecurringTasks,
  getTodayQueue,
  getUpcomingEntries,
  isRecurring,
  isTaskDoneOn,
  priorityDot,
  recLabel,
  subtaskStats,
  taskLinkSummary
} from '../tasks.js';
import { esc, ic, nice } from '../utils.js';

export function renderTaskRow(t, dateKey = now(), opts = {}) {
  const rec = isRecurring(t);
  const done = isTaskDoneOn(t, dateKey);
  const overdue = !rec && !t.done && t.due && t.due < now();
  const st = subtaskStats(t);
  const links = taskLinkSummary(t);
  const pinned = t.pinnedDay === now();
  const expanded = opts.showSubtasks || (ctx.tab.expTask === t.id && st.total > 0);

  const metaParts = [];
  if (rec) metaParts.push(`<span class="tag">${ic('repeat')}${esc(recLabel(t))}</span>`);
  if (!rec && t.done) metaParts.push(`<span class="tag">Done ${nice(t.done)}</span>`);
  else if (overdue) metaParts.push(`<span class="tag overdue">Overdue · ${nice(t.due)}</span>`);
  else if (t.due && !opts.hideDue) metaParts.push(`<span class="tag">${nice(t.due)}${t.time ? ' · ' + esc(t.time) : ''}</span>`);
  else if (t.time) metaParts.push(`<span class="tag">${esc(t.time)}</span>`);
  else if (!rec && !t.due) metaParts.push(`<span class="tag">Inbox</span>`);
  if (st.total) {
    metaParts.push(`<button type="button" class="tag linkbtn" data-a="texpand" data-id="${esc(t.id)}" aria-expanded="${!!expanded}">${st.done}/${st.total} subtasks</button>`);
  }

  const linkHtml = links
    .map(
      l =>
        `<button type="button" class="tag linkchip" data-a="srchgo" data-view="${esc(l.view)}" data-tab="${esc(l.tab || '')}" data-date="${esc(l.date || '')}" data-id="${esc(l.id || '')}" title="Open linked ${esc(l.kind)}">${esc(l.label)}</button>`
    )
    .join('');

  const subHtml =
    expanded && st.total
      ? `<div class="sublist">${t.subtasks
          .map(
            (s, i) =>
              `<div class="subli ${s.d ? 'done' : ''}">${tick(s.d, 'subtick', `data-id="${esc(t.id)}" data-i="${i}"`, s.t)}<span class="t sm">${esc(s.t)}</span></div>`
          )
          .join('')}</div>`
      : '';

  return `<div class="titem ${done ? 'done' : ''}">
    <div class="li">
      ${tick(done, 'todo', `data-id="${esc(t.id)}" data-k="${dateKey}"`, t.t)}
      <div class="gr">
        <div class="trow">${priorityDot(t.priority)}<span class="t">${esc(t.t)}</span></div>
        ${metaParts.length || linkHtml ? `<div class="tmeta">${metaParts.join('')}${linkHtml}</div>` : ''}
      </div>
      <div class="row" style="gap:2px">
        ${rec && !done && opts.allowSkip !== false ? `<button type="button" class="ib q" data-a="tskip" data-id="${esc(t.id)}" data-k="${dateKey}" title="Skip this occurrence" aria-label="Skip ${esc(t.t)} on ${nice(dateKey)}">${ic('skip-forward')}</button>` : ''}
        ${!done ? `<button type="button" class="ib q ${pinned ? 'pinned' : ''}" data-a="tpin" data-id="${esc(t.id)}" title="${pinned ? 'Unpin from Today' : 'Pin to Today'}" aria-label="${pinned ? `Unpin ${esc(t.t)} from Today` : `Pin ${esc(t.t)} to Today`}">${ic('pin')}</button>` : ''}
        ${edit('task', t.id, 'Edit ' + t.t)}
      </div>
    </div>
    ${subHtml}
  </div>`;
}

export function renderTasks() {
  const todayKey = now();
  const mode = ctx.tab.tasks || 'today';
  const pf = ctx.tab.taskPrio || 'all';
  const matchPrio = t => pf === 'all' || t.priority === pf;

  const todayAll = getTodayQueue(todayKey);
  const overdue = getOverdueTasks(todayKey);
  const inbox = getInboxTasks();
  const upcoming = getUpcomingEntries(todayKey, 30);
  const recurring = getRecurringTasks();
  const completed = getCompletedTasks();

  const tabItems = [
    ['today', `Today (${todayAll.filter(t => !isTaskDoneOn(t, todayKey)).length})`],
    ['inbox', `Inbox (${inbox.length})`],
    ['upcoming', `Upcoming (${upcoming.length})`],
    ['recurring', `Recurring (${recurring.length})`],
    ['completed', `Completed (${completed.length})`]
  ];

  let bodyHtml = '';
  if (mode === 'today') {
    const list = todayAll.filter(matchPrio);
    bodyHtml = card(
      'tk-today',
      overdue.length ? `Today · ${overdue.length} overdue` : 'Today',
      'check-square',
      list.length
        ? `<div>${list.map(t => renderTaskRow(t, todayKey)).join('')}</div>`
        : '<p class="empty">Nothing due today. Add a task below or press + New.</p>',
      `<button type="button" class="btn p" data-a="task">${ic('plus')}New task</button>`
    );
  } else if (mode === 'inbox') {
    const list = inbox.filter(matchPrio);
    bodyHtml = card(
      'tk-inbox',
      'Inbox',
      'list-todo',
      list.length
        ? `<div>${list.map(t => renderTaskRow(t, todayKey, { allowSkip: false })).join('')}</div>`
        : '<p class="empty">Unscheduled tasks live here until you give them a date.</p>',
      `<button type="button" class="btn p" data-a="task" data-inbox="1">${ic('plus')}Add to inbox</button>`
    );
  } else if (mode === 'upcoming') {
    const filtered = upcoming.filter(x => matchPrio(x.task));
    const grouped = new Map();
    for (const row of filtered) {
      if (!grouped.has(row.date)) grouped.set(row.date, []);
      grouped.get(row.date).push(row.task);
    }
    bodyHtml = grouped.size
      ? `<div class="stack">${[...grouped.entries()]
          .slice(0, 14)
          .map(([d, list]) =>
            card(
              'up-' + d,
              nice(d),
              'calendar',
              `<div>${list.map(t => renderTaskRow(t, d, { hideDue: true })).join('')}</div>`
            )
          )
          .join('')}</div>`
      : card('tk-up', 'Upcoming (next 30 days)', 'calendar', '<p class="empty">No upcoming tasks scheduled in the next 30 days.</p>');
  } else if (mode === 'recurring') {
    const list = recurring.filter(matchPrio);
    bodyHtml = card(
      'tk-rec',
      'Recurring tasks',
      'repeat',
      list.length
        ? `<div>${list
            .map(t => {
              const nextDate = getNextOccurrence(t, todayKey) || todayKey;
              return renderTaskRow(t, nextDate);
            })
            .join('')}</div>`
        : '<p class="empty">Create daily, weekly, weekday, monthly, or custom-interval tasks.</p>',
      `<button type="button" class="btn p" data-a="task" data-rec="1">${ic('plus')}New recurring</button>`
    );
  } else {
    const list = completed.filter(matchPrio);
    bodyHtml = card(
      'tk-done',
      'Completed',
      'check',
      list.length
        ? `<div>${list.slice(0, 60).map(t => renderTaskRow(t, t.done || todayKey, { allowSkip: false })).join('')}</div>`
        : '<p class="empty">Finished one-off tasks appear here.</p>'
    );
  }

  return `<div class="top">
    <h1>Tasks</h1>
    <div class="tabs" role="group" aria-label="Task views">
      ${tabItems
        .map(
          ([k, l]) =>
            `<button type="button" class="chip" data-a="tab" data-v="tasks" data-k="${k}" aria-pressed="${mode === k}">${esc(l)}</button>`
        )
        .join('')}
    </div>
  </div>
  <form class="qa" data-s="addtask" data-mode="${mode}">
    <input id="ntask" name="t" placeholder="${mode === 'inbox' ? 'Capture an unscheduled task…' : 'Add a task for today…'}" aria-label="Add a task" autocomplete="off">
    <button type="submit" class="btn p">Add</button>
  </form>
  <div class="row wrap sp" style="margin:-4px 0 16px">
    <div class="acts" role="group" aria-label="Filter by priority">
      ${['all', 'high', 'medium', 'low']
        .map(
          p =>
            `<button type="button" class="chip ${p !== 'all' ? 'pchip' : ''}" data-a="tprio" data-k="${p}" aria-pressed="${pf === p}">${p === 'all' ? 'All priorities' : `${priorityDot(p)}${PRIORITIES[p].label}`}</button>`
        )
        .join('')}
    </div>
    <span class="sm mut">${ctx.S.todos.filter(t => isRecurring(t) || !t.done).length} active</span>
  </div>
  <div class="stack">${bodyHtml}</div>`;
}
