import { ALLD, M3 } from './constants.js';
import { ctx, now } from './state.js';
import { dt, key, num, p2, plus, uid } from './utils.js';

export function parseQuick(s) {
  let x = ' ' + s.trim() + ' ';
  let d = null;
  let time = '';
  let rep = [];
  let dur = 60;
  let y = false;
  let hit = false;
  const t = now();

  const cut = (r, f) => {
    const m = x.match(r);
    if (m) {
      f(m);
      x = x.replace(m[0], ' ');
      hit = true;
    }
    return m;
  };

  const wd = '(sun|mon|tue|wed|thu|fri|sat)(?:day|sday|nesday|rsday|urday|s)?';
  const wi = w => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(w.toLowerCase().slice(0, 3));

  cut(/\s(?:every\s?day|daily)(?=\s)/i, () => {
    rep = [...ALLD];
  });
  cut(new RegExp('\\severy((?:[\\s,]+(?:and\\s+)?' + wd + ')+)(?=\\s)', 'i'), m => {
    rep = [...new Set((m[1].match(new RegExp(wd, 'gi')) || []).map(wi))];
  });
  cut(/\sfor\s+(\d+(?:\.\d+)?)\s?(h|hr|hrs|hours?|m|mins?|minutes?)(?=\s)/i, m => {
    dur = Math.round(num(m[1]) * (/^h/i.test(m[2]) ? 60 : 1));
  });

  cut(/\s(?:at\s+)?(1[0-2]|0?[1-9])(?:[:.]([0-5]\d))?\s?(am|pm)(?=\s)/i, m => {
    time = p2((+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0)) + ':' + (m[2] || '00');
  }) ||
    cut(/\s(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/, m => {
      time = p2(+m[1]) + ':' + m[2];
    });

  const mo = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
  const mk = (D0, M) => {
    const mi = M3.findIndex(z => z.toLowerCase() === M.toLowerCase().slice(0, 3));
    if (mi < 0) return;
    let Y = +t.slice(0, 4);
    const maxDay = yr => new Date(yr, mi + 1, 0).getDate();
    if (D0 < 1 || D0 > Math.max(maxDay(Y), maxDay(Y + 1))) return;
    if (D0 > maxDay(Y)) Y += 1;
    let candidate = `${Y}-${p2(mi + 1)}-${p2(D0)}`;
    if (candidate < t) {
      const nextY = Y + 1;
      if (D0 <= maxDay(nextY)) candidate = `${nextY}${candidate.slice(4)}`;
    }
    d = key(dt(candidate));
  };

  cut(new RegExp('\\s(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+' + mo + '(?=\\s)', 'i'), m => mk(+m[1], m[2])) ||
    cut(new RegExp('\\s(?:on\\s+)?' + mo + '\\s+(\\d{1,2})(?:st|nd|rd|th)?(?=\\s)', 'i'), m => mk(+m[2], m[1])) ||
    cut(/\s(?:day after tomorrow)(?=\s)/i, () => { d = plus(t, 2); }) ||
    cut(/\s(?:tomorrow|tmrw)(?=\s)/i, () => { d = plus(t, 1); }) ||
    cut(/\s(?:today|tonight)(?=\s)/i, () => { d = t; }) ||
    (!rep.length &&
      cut(new RegExp('\\s(?:on\\s+|next\\s+)?' + wd + '(?=\\s)', 'i'), m => {
        const nowHr = new Date();
        const curTime = p2(nowHr.getHours()) + ':' + p2(nowHr.getMinutes());
        d = plus(t, (wi(m[1]) - dt(t).getDay() + 7) % 7 || (time > curTime ? 0 : 7));
      }));

  if (/birthday|anniversary/i.test(s) && d) y = true;
  const n = x.replace(/\s+/g, ' ').trim();
  if (!hit || !n) return null;

  d ??= ctx.view === 'today' || ctx.view === 'week' ? (ctx.cur < t ? t : ctx.cur) : t;
  if (rep.length) {
    while (!rep.includes(dt(d).getDay())) d = plus(d, 1);
  }

  const cat = y
    ? 'Birthday'
    : /gym|run|yoga|walk|doctor|dentist|workout|pilates|swim/i.test(n)
      ? 'Health'
      : /class|exam|study|lecture|assignment|revision/i.test(n)
        ? 'Study'
        : /call|meeting|team|client|deadline|shoot/i.test(n)
          ? 'Work'
          : /mom|dad|family|home/i.test(n)
            ? 'Family'
            : /movie|party|dinner|trip|concert/i.test(n)
              ? 'Fun'
              : 'Personal';

  return {
    id: uid(),
    t: n[0].toUpperCase() + n.slice(1),
    d,
    time,
    dur,
    cat,
    rep,
    yearly: y,
    until: '',
    skip: []
  };
}
