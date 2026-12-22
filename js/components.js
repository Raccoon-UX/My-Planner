import { LOOKS, MO } from './constants.js';
import { ctx } from './state.js';
import { cl, esc, ic, key, nice, sum } from './utils.js';

export const card = (id, title, icon, body, extra = '') =>
  `<section class="card" data-c="${esc(id)}"><header>${ic(icon)}<h2>${title}</h2>${extra}</header>${body}</section>`;

export const tick = (on, a, data, label) =>
  `<button type="button" class="tick" role="checkbox" aria-checked="${!!on}" aria-label="${esc(label)}" data-a="${a}" ${data}><i>${ic('check')}</i></button>`;

export const bar = (v, k) =>
  `<div class="bar"><i data-tw="${esc(k)}" style="--v:${cl(v)}"></i></div>`;

export const plusB = (a, l, d = '') =>
  `<button type="button" class="ib" data-a="${a}" ${d} aria-label="${esc(l)}">${ic('plus')}</button>`;

export const edit = (a, id, l = 'Edit') =>
  `<button type="button" class="ib q" data-a="${a}" data-id="${esc(id)}" aria-label="${esc(l)}">${ic('pencil')}</button>`;

export const add = (id, a, ph, data = '') =>
  `<form class="add" data-s="${a}" ${data}><input id="${id}" name="t" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off"><button type="submit" class="ib" aria-label="Add">${ic('plus')}</button></form>`;

export const tabs = (v, o) =>
  `<div class="tabs" role="group" aria-label="View options">${Object.entries(o)
    .map(
      ([k, l]) =>
        `<button type="button" class="chip" data-a="tab" data-v="${v}" data-k="${k}" aria-pressed="${(ctx.tab[v] || Object.keys(o)[0]) === k}">${l}</button>`
    )
    .join('')}</div>`;

export const sel = (id, opts, v, at = '') =>
  `<select id="${id}" ${at}>${opts
    .map(o => {
      const [k, l] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
    })
    .join('')}</select>`;

export const chart = (ks, f, goal, lab, max0 = 0) => {
  const vs = ks.map(f);
  const mx = Math.max(goal || 0, max0, ...vs) * 1.08 || 1;
  const logged = vs.filter(Boolean);
  const avg = logged.length ? sum(vs) / logged.length : 0;
  return `<div class="ch" role="img" aria-label="${esc(logged.length ? lab(avg) + ' on average on logged days' : 'No data logged yet')}">${
    goal
      ? `<b style="bottom:${(goal / mx) * 100}%"><span>Target ${esc(lab(goal))}</span></b>`
      : ''
  }${vs
    .map(
      (v, i) =>
        `<i class="${(goal && v >= goal) || !goal ? 'g' : ''}" style="--h:${(v / mx) * 100}" title="${nice(ks[i])}: ${esc(lab(v))}"></i>`
    )
    .join('')}</div><div class="chx"><span>${nice(ks[0])}</span><span>${nice(ks.at(-1))}</span></div>`;
};

export const cols = (id, cs) =>
  `<div class="cols" data-cols="${esc(id)}">${cs.join('')}</div>`;

export const quick = () =>
  `<form class="qa" data-s="quick"><input id="qadd" name="t" placeholder="Add anything: dentist tue 4pm" aria-label="Quick add" autocomplete="off"><button type="submit" class="btn p">Add</button></form>`;

export const swatches = () =>
  `<div class="sw">${Object.entries(LOOKS)
    .map(
      ([k, [n, a, b]]) =>
        `<button type="button" data-a="look" data-k="${k}" aria-pressed="${ctx.S.look === k}"><i style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></i>${n}</button>`
    )
    .join('')}</div>`;

export const monNav = () => {
  const [y, m] = ctx.mon.split('-').map(Number);
  const f = n => key(new Date(y, m - 1 + n, 1)).slice(0, 7);
  return `<div class="row"><button type="button" class="ib" data-a="mon" data-k="${f(-1)}" aria-label="Previous month">${ic('chevron-left')}</button><b style="min-width:130px;text-align:center">${MO[m - 1]} ${y}</b><button type="button" class="ib" data-a="mon" data-k="${f(1)}" aria-label="Next month">${ic('chevron-right')}</button></div>`;
};
