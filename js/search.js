import { ctx, money } from './state.js';
import { isRecurring, recLabel } from './tasks.js';
import { esc, ic, nice } from './utils.js';

export function buildSearchIndex(query) {
  const q = String(query || '').trim().toLowerCase();
  const results = [];
  const match = (...parts) => !q || parts.some(p => String(p || '').toLowerCase().includes(q));

  // Tasks
  for (const t of ctx.S.todos) {
    if (match(t.t, t.notes, t.due, recLabel(t), ...(t.subtasks || []).map(s => s.t))) {
      results.push({
        type: 'Task',
        icon: 'check-square',
        title: t.t,
        sub: [isRecurring(t) ? recLabel(t) : t.due ? nice(t.due) : 'Inbox', t.priority !== 'none' ? t.priority : ''].filter(Boolean).join(' · '),
        action: 'srchopen',
        view: 'tasks',
        id: t.id,
        done: !isRecurring(t) && !!t.done
      });
    }
  }

  // Events
  for (const e of ctx.S.events) {
    if (match(e.t, e.cat, e.d, e.time)) {
      results.push({
        type: 'Event',
        icon: 'calendar',
        title: e.t,
        sub: `${nice(e.d)}${e.time ? ' · ' + e.time : ''} · ${e.cat}`,
        action: 'srchopen',
        view: 'week',
        date: e.d,
        id: e.id
      });
    }
  }

  // Goals
  for (const g of ctx.S.goals) {
    if (match(g.t, g.area, g.why, g.q, ...(g.steps || []).map(s => s.t))) {
      results.push({
        type: 'Goal',
        icon: 'target',
        title: g.t,
        sub: `${g.area} · ${g.q || 'All year'}`,
        action: 'srchopen',
        view: 'goals',
        tab: 'goals',
        id: g.id
      });
    }
  }

  // Habits
  for (const h of ctx.S.habits) {
    if (match(h.name)) {
      results.push({
        type: 'Habit',
        icon: 'repeat',
        title: h.name,
        sub: 'Habit tracker',
        action: 'srchopen',
        view: 'habits',
        id: h.id
      });
    }
  }

  // Study Subjects & Exams
  for (const s of ctx.S.subjects) {
    if (match(s.n, ...(s.topics || []).map(x => x.t))) {
      results.push({
        type: 'Subject',
        icon: 'book-open',
        title: s.n,
        sub: `${(s.topics || []).length} topics`,
        action: 'srchopen',
        view: 'study',
        id: s.id
      });
    }
  }
  for (const x of ctx.S.exams) {
    if (match(x.n, x.d)) {
      results.push({
        type: 'Exam',
        icon: 'graduation-cap',
        title: x.n,
        sub: nice(x.d),
        action: 'srchopen',
        view: 'study',
        id: x.id
      });
    }
  }

  // Notes
  for (const n of ctx.S.notes) {
    if (match(n.t, n.b)) {
      results.push({
        type: 'Note',
        icon: 'notebook-pen',
        title: n.t || 'Untitled note',
        sub: (n.b || '').slice(0, 72),
        action: 'srchopen',
        view: 'journal',
        tab: 'notes',
        id: n.id
      });
    }
  }

  // Lists
  for (const l of ctx.S.lists) {
    if (match(l.n, ...(l.i || []).map(x => x.t))) {
      results.push({
        type: 'List',
        icon: 'list-todo',
        title: l.n,
        sub: `${(l.i || []).length} items`,
        action: 'srchopen',
        view: 'journal',
        tab: 'lists',
        id: l.id
      });
    }
  }

  // Journal entries
  if (q) {
    const jKeys = Object.keys(ctx.S.days)
      .filter(k => (ctx.S.days[k].jr || ctx.S.days[k].grat) && match(ctx.S.days[k].jr, ctx.S.days[k].grat, k))
      .sort()
      .reverse()
      .slice(0, 8);
    for (const k of jKeys) {
      const d = ctx.S.days[k];
      results.push({
        type: 'Journal',
        icon: 'notebook-pen',
        title: nice(k),
        sub: (d.grat || d.jr || '').slice(0, 72),
        action: 'srchopen',
        view: 'today',
        date: k
      });
    }
  }

  // People
  for (const p of ctx.S.people) {
    if (match(p.n)) {
      results.push({
        type: 'Person',
        icon: 'heart',
        title: p.n,
        sub: `Every ${p.every || 7} days`,
        action: 'srchopen',
        view: 'today',
        id: p.id
      });
    }
  }

  // Money entries (limit to 6 most recent matches)
  if (q) {
    const txs = ctx.S.tx
      .filter(x => match(x.t, x.c, x.d, x.a))
      .sort((a, b) => b.d.localeCompare(a.d))
      .slice(0, 6);
    for (const x of txs) {
      results.push({
        type: x.k === 'in' ? 'Income' : 'Expense',
        icon: 'wallet',
        title: x.t || x.c,
        sub: `${nice(x.d)} · ${x.k === 'in' ? '+' : ''}${money(x.a)}`,
        action: 'srchopen',
        view: 'money',
        mon: x.d.slice(0, 7)
      });
    }
  }

  return q ? results.slice(0, 40) : results.slice(0, 12);
}

export function renderSearchResults(query) {
  const items = buildSearchIndex(query);
  if (!items.length) {
    return `<p class="empty" style="padding:18px 8px;text-align:center">No matches for “${esc(query)}”.</p>`;
  }
  return items
    .map(
      (r, idx) =>
        `<button type="button" class="sres ${idx === 0 ? 'on' : ''}" data-a="srchgo" data-view="${esc(r.view)}" data-tab="${esc(r.tab || '')}" data-date="${esc(r.date || '')}" data-mon="${esc(r.mon || '')}" data-id="${esc(r.id || '')}" data-type="${esc(r.type)}">${ic(r.icon)}<span class="gr"><b>${esc(r.title)}</b>${r.sub ? `<br><span class="xs mut">${esc(r.sub)}</span>` : ''}</span><span class="sbadge">${esc(r.type)}</span></button>`
    )
    .join('');
}
