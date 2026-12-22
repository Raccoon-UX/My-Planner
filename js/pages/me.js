import { card, sel, swatches } from '../components.js';
import { CARDS, CURRENCIES, TGF } from '../constants.js';
import { ctx } from '../state.js';
import { esc, ic, nice, num } from '../utils.js';

export function renderMe() {
  const t = ctx.S.tg;
  return `<div class="top"><h1>Me</h1></div>
  <div class="g2">
    ${card(
      'mn',
      'You',
      'user',
      `<label class="f">Your name<input id="nm" data-root="name" value="${esc(ctx.S.name)}" placeholder="Name on the planner"></label><div class="times"><label class="f">Currency${sel('cu', CURRENCIES, ctx.S.cur, 'data-root="cur"')}</label><label class="f">Week starts${sel('ws', [[1, 'Monday'], [0, 'Sunday']], ctx.S.ws, 'data-root="ws"')}</label></div>`
    )}
    ${card('mc', 'Colour', 'palette', swatches())}
    ${card(
      'mg',
      'Daily targets',
      'target',
      `<div class="times">${TGF.map(
        ([k, l, s]) =>
          `<label class="f">${l}<input type="number" inputmode="decimal" id="tg${k}" data-tg="${k}" min="1" step="${s}" value="${num(t[k])}"></label>`
      ).join('')}</div><p class="sm mut">Pick numbers that suit you. Your doctor's advice comes first.</p>`
    )}
    ${card(
      'mh',
      'What shows on Today',
      'eye',
      `<div class="acts"><button type="button" class="chip" data-a="toggle" data-k="overview" aria-pressed="${!ctx.S.off.overview}">Overview row</button>${Object.entries(CARDS)
        .map(
          ([k, [l]]) =>
            `<button type="button" class="chip" data-a="toggle" data-k="${k}" aria-pressed="${!ctx.S.off[k]}">${l}</button>`
        )
        .join('')}</div><p class="sm mut">Turning a card off hides it. Nothing you logged is deleted.</p>`
    )}
    ${card(
      'mk',
      'Backup',
      'save',
      `<p>Everything you write stays in this browser on this device. Nobody else can see it, including whoever sent you the planner. Save a backup every week or so, or to move to another device.</p><div class="acts"><button type="button" class="btn p" data-a="bsave">${ic('save')}Save a backup</button><button type="button" class="btn" data-a="bcopy">Copy as text</button><button type="button" class="btn" data-a="brest">Restore</button></div><p class="sm mut">${ctx.S.backup ? 'Last backup ' + nice(ctx.S.backup) : 'No backup yet'}</p>`
    )}
    ${card(
      'mr',
      'Sample and reset',
      'refresh-cw',
      `<p>See a planner that has been in use for half a year, or wipe yours and begin again.</p><div class="acts">${
        ctx.demo
          ? '<button type="button" class="btn p" data-a="undemo">Leave the sample</button>'
          : '<button type="button" class="btn" data-a="demo">Look at the sample</button><button type="button" class="btn" data-a="wipe">Start over</button>'
      }</div>`
    )}
  </div>
  <p class="sm mut" style="margin-top:20px">Made by @thesanskaarsingh</p>`;
}
