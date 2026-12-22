import { IC, M3, W3 } from './constants.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const esc = v =>
  String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

export const ic = n =>
  `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

export const num = (v, d = 0) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : d;
};

export const cl = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const uid = () => Math.random().toString(36).slice(2, 9);
export const sum = a => a.reduce((x, y) => x + y, 0);
export const p2 = n => String(n).padStart(2, '0');

export const key = d =>
  `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;

export const dt = k => {
  const [y, m, d] = String(k).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const plus = (k, n) => {
  const d = dt(k);
  d.setDate(d.getDate() + n);
  return key(d);
};

export const gap = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);

export const nice = k => {
  const d = dt(k);
  return `${W3[d.getDay()]} ${d.getDate()} ${M3[d.getMonth()]}`;
};

export const hm = m => {
  m = Math.round(m);
  return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + p2(m % 60) : '');
};

export const mins = t => {
  const [a, b] = String(t || '0:0').split(':').map(Number);
  return (a || 0) * 60 + (b || 0);
};

let audioCtx;
export const ensureAudio = () => {
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch {
    // Audio unavailable
  }
};

export const beep = () => {
  try {
    ensureAudio();
    if (!audioCtx) return;
    [0, 0.25, 0.5].forEach(o => {
      const s = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      s.frequency.value = 660 + o * 440;
      g.gain.setValueAtTime(0.18, audioCtx.currentTime + o);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + o + 0.4);
      s.connect(g).connect(audioCtx.destination);
      s.start(audioCtx.currentTime + o);
      s.stop(audioCtx.currentTime + o + 0.42);
    });
  } catch {
    // Ignore audio errors
  }
};
