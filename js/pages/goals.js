import { bar, card, cols, edit, tabs, tick } from '../components.js';
import { AC, AREAS, GOAL_IDEAS, TINY_WHEEL } from '../constants.js';
import { ctx, gprog } from '../state.js';
import { getLinkedTasks, isRecurring } from '../tasks.js';
import { esc, ic, num, sum } from '../utils.js';

function goalsList() {
  const gs = ctx.S.goals;
  const av = gs.length ? sum(gs.map(gprog)) / gs.length : 0;

  return `${
    gs.length
      ? `<section class="card" style="margin-bottom:16px"><div class="row sp wrap"><span><span class="n big">${Math.round(av * 100)}%</span> across ${gs.length} ${gs.length === 1 ? 'goal' : 'goals'}</span><button type="button" class="btn p" data-a="goal">${ic('plus')}New goal</button></div>${bar(av, 'ga')}</section>`
      : ''
  }
  ${cols(
    'goals',
    [
      ...gs.map(g => {
        const p = gprog(g);
        const linked = getLinkedTasks('goalId', g.id).filter(t => isRecurring(t) || !t.done);
        return card(
          'g' + g.id,
          esc(g.t),
          'target',
          `<p class="sm mut">${esc(g.area)} · ${esc(g.q || 'All year')}</p>${g.why ? `<p class="jr">${esc(g.why)}</p>` : ''}<div class="row"><div class="gr">${bar(p, 'g' + esc(g.id))}</div><b>${Math.round(p * 100)}%</b></div>${
            num(g.goal)
              ? `<div class="step"><button type="button" class="ib" data-a="gnow" data-id="${esc(g.id)}" data-n="-1" aria-label="One less">${ic('minus')}</button><div><span class="n" style="font-size:30px">${num(g.now)}</span><p class="sm mut">of ${num(g.goal)} ${esc(g.unit)}</p></div><button type="button" class="ib" data-a="gnow" data-id="${esc(g.id)}" data-n="1" aria-label="One more">${ic('plus')}</button></div>`
              : ''
          }${
            (g.steps || []).length
              ? `<div>${g.steps
                  .map(
                    (s, i) =>
                      `<div class="li ${s.d ? 'done' : ''}">${tick(s.d, 'gstep', `data-id="${esc(g.id)}" data-i="${i}"`, s.t)}<span class="t">${esc(s.t)}</span>${!s.d ? `<button type="button" class="ib q" data-a="step2task" data-goal="${esc(g.id)}" data-t="${esc(s.t)}" title="Create linked task" aria-label="Create task from ${esc(s.t)}">${ic('check-square')}</button>` : ''}</div>`
                  )
                  .join('')}</div>`
              : ''
          }<div class="row sp wrap"><div class="acts"><button type="button" class="btn ${g.done ? '' : 'p'}" data-a="gdone" data-id="${esc(g.id)}">${g.done ? 'Reopen' : 'Mark as done'}</button><button type="button" class="btn" data-a="task" data-goal="${esc(g.id)}">${ic('plus')}Task</button></div>${linked.length ? `<span class="xs mut">${linked.length} linked ${linked.length === 1 ? 'task' : 'tasks'}</span>` : ''}</div>`,
          edit('goal', g.id, 'Edit ' + g.t)
        );
      }),
      card(
        'gi',
        'Need a starting point?',
        'sparkles',
        `<div class="acts">${GOAL_IDEAS.filter(x => !gs.some(g => g.t === x[0]))
          .map(x => `<button type="button" class="chip dash" data-a="goalidea" data-t="${esc(x[0])}">${esc(x[0])}</button>`)
          .join('')}</div>${gs.length ? '' : `<button type="button" class="btn p" data-a="goal">${ic('plus')}Write my own</button>`}`
      )
    ]
  )}`;
}

function wheelView() {
  const v = AREAS.map(a => num(ctx.S.wheel[a]));
  const pol = (a, r) => [200 + Math.cos(a) * r, 200 + Math.sin(a) * r];
  const seg = (i, r0, r1) => {
    const a = (i / 8 - 0.25) * 2 * Math.PI;
    const b = ((i + 1) / 8 - 0.25) * 2 * Math.PI;
    const [x, y] = pol(a, r1);
    const [X, Y] = pol(b, r1);
    const [p, o] = pol(b, r0);
    const [P2, O] = pol(a, r0);
    return `M${x} ${y}A${r1} ${r1} 0 0 1 ${X} ${Y}L${p} ${o}A${r0} ${r0} 0 0 0 ${P2} ${O}Z`;
  };
  const rated = v.filter(Boolean);
  const av = rated.length ? sum(rated) / rated.length : 0;
  const lo = v
    .map((x, i) => [x, AREAS[i]])
    .filter(x => x[0])
    .sort((a, b) => a[0] - b[0])[0];

  return `<div class="g2">
    <section class="card">
      <svg class="wheel" viewBox="-14 -14 428 428" role="group" aria-label="Life wheel">
        ${AREAS.map(
          (a, i) =>
            Array.from(
              { length: 10 },
              (_, n) =>
                `<path d="${seg(i, 46 + n * 12, 58 + n * 12)}" fill="${n < v[i] ? AC[i] : 'var(--card2)'}" data-a="wheel" data-k="${a}" data-n="${n + 1}" tabindex="0" role="button" aria-label="${a} ${n + 1} of 10"><title>${a} ${n + 1}</title></path>`
            ).join('') +
            (() => {
              const m = ((i + 0.5) / 8 - 0.25) * 2 * Math.PI;
              const [x, y] = pol(m, 186);
              const d = (m * 180) / Math.PI + 90;
              return `<text x="${x}" y="${y + 5}" transform="rotate(${d > 90 && d < 270 ? d - 180 : d} ${x} ${y})">${a}</text>`;
            })()
        ).join('')}
        <text x="200" y="207" style="font:600 36px 'Gabarito Variable',sans-serif">${av ? av.toFixed(1) : '?'}</text>
      </svg>
    </section>
    <section class="card">
      <h2>How full does each part feel, out of 10?</h2>
      <div>${AREAS.map((a, i) => `<label class="rng"><b>${a}</b><input type="range" min="0" max="10" id="wh${a}" data-wh="${a}" value="${v[i]}"><b class="n" style="font-size:21px">${v[i] || '–'}</b></label>`).join('')}</div>
      ${lo ? `<div class="note" style="padding:14px 18px"><span>${lo[1]} is lowest right now. ${TINY_WHEEL[lo[1]]}</span></div>` : '<p class="mut">Tap the wheel or slide. Come back each month and see what moved.</p>'}
    </section>
  </div>`;
}

const visionView = () =>
  `<div class="g2">${card(
    'vw',
    'My word for 2027',
    'sparkles',
    `<input id="vw" data-v="word" value="${esc(ctx.S.vision.word)}" placeholder="One word" aria-label="My word for 2027" style="font:600 34px 'Gabarito Variable',sans-serif;min-height:74px;text-align:center">`
  )}${[
    ['dec', 'On 31 December 2027, I want to say', 'target'],
    ['keep', 'Bring with me from 2026', 'heart'],
    ['drop', 'Leave behind', 'wind'],
    ['proud', 'The person I want to be', 'user']
  ]
    .map(([k, l, i]) =>
      card('v' + k, l, i, `<textarea id="v${k}" data-v="${k}" aria-label="${l}" style="min-height:130px">${esc(ctx.S.vision[k])}</textarea>`)
    )
    .join('')}${card(
    'vq',
    'A focus for each quarter',
    'calendar',
    [1, 2, 3, 4]
      .map(
        n =>
          `<label class="f">${['January to March', 'April to June', 'July to September', 'October to December'][n - 1]}<input id="vq${n}" data-v="q${n}" value="${esc(ctx.S.vision['q' + n])}"></label>`
      )
      .join('')
  )}</div>`;

export function renderGoals() {
  const t = ctx.tab.goals || 'goals';
  return `<div class="top"><h1>What 2027 is for</h1>${tabs('goals', {
    goals: 'Goals',
    wheel: 'Life wheel',
    vision: 'Vision'
  })}</div>${t === 'goals' ? goalsList() : t === 'wheel' ? wheelView() : visionView()}`;
}
