import { add, card, cols, edit, tabs, tick } from '../components.js';
import { ctx } from '../state.js';
import { getLinkedTasks, isRecurring } from '../tasks.js';
import { esc, ic, nice, num } from '../utils.js';
import { T } from './today.js';

function daysView() {
  const ks = Object.keys(ctx.S.days)
    .filter(k => ctx.S.days[k].jr || ctx.S.days[k].grat)
    .sort()
    .reverse();
  const qLower = ctx.q.toLowerCase();
  const m = ks.filter(
    k => !ctx.q || (ctx.S.days[k].jr + ' ' + ctx.S.days[k].grat).toLowerCase().includes(qLower)
  );

  return `<div class="stack">
    ${T.grat()}
    ${ks.length ? `<div class="row"><input id="srch" data-q value="${esc(ctx.q)}" type="search" placeholder="Search your entries" aria-label="Search journal entries" class="gr">${ctx.q ? `<button type="button" class="btn" data-a="clearq">Clear</button>` : ''}</div>` : ''}
    <div id="jl" class="stack">
      ${
        m
          .slice(0, 60)
          .map(
            k => {
              const linked = getLinkedTasks('journalDate', k).filter(tk => isRecurring(tk) || !tk.done);
              return `<section class="card"><div class="row sp wrap"><h3>${nice(k)}</h3><div class="row"><button type="button" class="lk sm" style="min-height:32px" data-a="task" data-jdate="${k}">+ Task</button><button type="button" class="lk sm" style="min-height:32px" data-a="open" data-k="${k}">Open day</button></div></div>${ctx.S.days[k].grat ? `<p><b>One good thing:</b> ${esc(ctx.S.days[k].grat)}</p>` : ''}${ctx.S.days[k].jr ? `<p class="jr">${esc(ctx.S.days[k].jr)}</p>` : ''}${linked.length ? `<p class="xs mut">${linked.length} linked ${linked.length === 1 ? 'task' : 'tasks'}</p>` : ''}</section>`;
            }
          )
          .join('') ||
        `<p class="empty">${ctx.q ? 'No entries match your search.' : 'Your entries will collect here.'}</p>`
      }
    </div>
  </div>`;
}

const notesView = () =>
  `<div class="acts" style="margin-bottom:16px"><button type="button" class="btn p" data-a="note">${ic('plus')}New note</button></div>${
    ctx.S.notes.length
      ? cols(
          'notes',
          [...ctx.S.notes]
            .sort((a, b) => num(b.ts) - num(a.ts))
            .map(n => {
              const linked = getLinkedTasks('noteId', n.id).filter(tk => isRecurring(tk) || !tk.done);
              return card('n' + n.id, esc(n.t || 'Untitled'), 'notebook-pen', `<p class="jr">${esc(n.b)}</p><div class="row sp wrap"><button type="button" class="btn" data-a="task" data-note="${esc(n.id)}">${ic('plus')}Task</button>${linked.length ? `<span class="xs mut">${linked.length} linked ${linked.length === 1 ? 'task' : 'tasks'}</span>` : ''}</div>`, edit('note', n.id, 'Edit note'));
            })
        )
      : '<p class="empty">Ideas, plans, things people said. Keep them here.</p>'
  }`;

const listsView = () =>
  `<div class="acts" style="margin-bottom:16px"><button type="button" class="btn p" data-a="list">${ic('plus')}New list</button></div>${
    ctx.S.lists.length
      ? cols(
          'lists',
          ctx.S.lists.map(l =>
            card(
              'l' + l.id,
              esc(l.n),
              'list-todo',
              `<div>${
                (l.i || [])
                  .map(
                    (x, i) =>
                      `<div class="li ${x.d ? 'done' : ''}">${tick(x.d, 'lid', `data-id="${esc(l.id)}" data-i="${i}"`, x.t)}<span class="t">${esc(x.t)}</span><button type="button" class="ib q" data-a="lix" data-id="${esc(l.id)}" data-i="${i}" aria-label="Delete ${esc(x.t)}">${ic('x')}</button></div>`
                  )
                  .join('') || '<p class="empty">Empty so far.</p>'
              }</div>${add('nl' + esc(l.id), 'addli', 'Add to this list', `data-id="${esc(l.id)}"`)}`,
              edit('list', l.id, 'Edit ' + l.n)
            )
          )
        )
      : '<p class="empty">No lists yet. Create one for books, movies, or your bucket list.</p>'
  }`;

export function renderJournal() {
  const t = ctx.tab.journal || 'journal';
  return `<div class="top"><h1>Journal</h1>${tabs('journal', {
    journal: 'Days',
    notes: 'Notes',
    lists: 'Lists'
  })}</div>${t === 'journal' ? daysView() : t === 'notes' ? notesView() : listsView()}`;
}
