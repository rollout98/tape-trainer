// DOM Selector helpers
export const $ = s => document.querySelector(s);
export const el = h => {
  const d = document.createElement('div');
  d.innerHTML = h;
  return d.firstElementChild;
};

// Math & Array helpers
export const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Formatting helpers
export const money = (n, d = 0) => (n < 0 ? '−$' : '+$') + Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmtHr = h => {
  const hh = Math.floor(h), mm = h % 1 ? '30' : '00', ap = hh < 12 ? 'AM' : 'PM', d = hh % 12 === 0 ? 12 : hh % 12;
  return d + ':' + mm + ' ' + ap;
};
export const statClr = s => s === 'Prime' ? 'up' : s === 'Avoid' ? 'down' : 'gold';

// Session rules logic
export function sessionStatus(inst, h) {
  if (inst === 'MNQ') {
    if (h >= 8.5 && h < 11) return 'Prime';
    if ((h >= 7 && h < 8.5) || (h >= 11 && h < 12) || (h >= 13 && h < 15)) return 'Marginal';
    return 'Avoid';
  }
  if (h >= 2 && h < 5) return 'Prime';
  if (h >= 8 && h < 11) return 'Prime';
  if ((h >= 7 && h < 8) || (h >= 11 && h < 12) || (h >= 18) || (h < 2) || (h >= 5 && h < 7)) return 'Marginal';
  return 'Avoid';
}

export function sessionWhy(inst, h, a) {
  if (inst === 'MNQ') return a === 'Prime' ? 'The 8:30 CT cash open is NQ prime time.' : a === 'Avoid' ? 'Outside US hours NQ thins out and chops.' : 'Pre-open or late session — tradeable but second-tier.';
  return a === 'Prime' ? 'London (2–5) or the US morning is gold prime time.' : a === 'Avoid' ? 'Midday is gold\'s dead zone.' : 'Gold is alive but thinner here — stay selective.';
}

// Storage State Logic
export function load() {
  try {
    return JSON.parse(localStorage.getItem('tape_v1'));
  } catch (e) {
    return null;
  }
}

export function save() {
  try {
    localStorage.setItem('tape_v1', JSON.stringify(S));
  } catch (e) {}
}

export let S = load() || { v: 1, mod: {} };

export function resetState() {
  // Clear local storage and reset local live reference
  localStorage.removeItem('tape_v1');
  // Re-assign in place to keep imported references valid
  for (const prop in S) {
    delete S[prop];
  }
  Object.assign(S, { v: 1, mod: {} });
}

export const blank = () => ({ answered: 0, correct: 0, points: 0, best: 0, cleared: false });
export const ms = id => S.mod[id] || (S.mod[id] = blank());

export const dayKey = d => {
  const x = d || new Date();
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
};

export function touchDay() {
  const t = dayKey();
  S.days = S.days || {};
  S.strk = S.strk || { n: 0, last: null };
  if (S.strk.last !== t) {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    S.strk.n = (S.strk.last === dayKey(y)) ? S.strk.n + 1 : 1;
    S.strk.last = t;
  }
  S.days[t] = true;
  save();
}

export const streakN = () => {
  if (!S.strk || !S.strk.last) return 0;
  const t = dayKey(), y = new Date();
  y.setDate(y.getDate() - 1);
  return (S.strk.last === t || S.strk.last === dayKey(y)) ? S.strk.n : 0;
};

export const totalPoints = () => {
  return Object.values(S.mod).reduce((a, m) => a + m.points, 0) +
         ((S.mix && S.mix.points) || 0) +
         ((S.wu && S.wu.points) || 0);
};

export const clearedCount = () => Object.values(S.mod).filter(m => m.cleared).length;

export function rankName() {
  const c = clearedCount();
  return ['Rookie', 'Apprentice', 'Apprentice', 'Operator', 'Operator', 'Sharp', 'Sharp', 'Eval-ready'][c] || 'Rookie';
}

export const acc = st => st.answered ? Math.round(st.correct / st.answered * 100) : 0;
