import {
  S,
  save,
  touchDay,
  el,
  $,
  rnd,
  pick,
  shuffle,
  money
} from './storage.js';
import { candleSvg, CLR } from './charts.js';
import { renderHome } from '../app.js';

export let cap = null;
export let capTimer = null;

// Helper to render shell top bar in capstone
function shell(title, sub) {
  return `<div class="topnav"><button class="iconbtn" id="back">←</button><div class="t">${title}<small>${sub}</small></div></div>`;
}

export function cleanCapstoneTimer() {
  if (capTimer) {
    clearInterval(capTimer);
    capTimer = null;
  }
}

export function genCandles() {
  const regimes = shuffle(['up', 'down', 'chop', 'chop', pick(['up', 'down'])]);
  const candles = [], decisions = [];
  let p = 20000;
  regimes.forEach((reg, s) => {
    for (let k = 0; k < 8; k++) {
      const o = p;
      let step = reg === 'up' ? rnd(3, 9) : reg === 'down' ? -rnd(3, 9) : rnd(-5, 5);
      const c = +(o + step * 0.25 * 4).toFixed(2);
      const h = Math.max(o, c) + rnd(0, 4) * 0.25, l = Math.min(o, c) - rnd(0, 4) * 0.25;
      candles.push({ o, h, l, c });
      p = c;
      if (k === 6) decisions.push({ idx: candles.length - 1, truth: reg, read: null, readOk: null, sizeOk: null, stop: pick([5, 8, 10]) });
    }
  });
  return { candles, decisions };
}

export function startCap() {
  cap = { ...genCandles(), i: 2, d: 0, R: 0, phase: 'replay', pts: 0, poss: 0 };
  window.phase = 'cap';
  capRender();
  capRun();
}

export function capRun() {
  cleanCapstoneTimer();
  capTimer = setInterval(capTick, 300);
}

export function capTick() {
  if (!cap || cap.phase !== 'replay') return;
  cap.i++;
  const dec = cap.decisions[cap.d];
  if (dec && cap.i === dec.idx) {
    cap.phase = 'decide';
    cleanCapstoneTimer();
  } else if (cap.i >= cap.candles.length - 1) {
    cap.phase = 'done';
    cleanCapstoneTimer();
    capResult();
    return;
  }
  capRender();
}

export function capRender() {
  const dec = cap.decisions[cap.d];
  const hud = `<div class="chips" style="margin:10px 0 0">
    <span class="chip"><span class="k">decision</span><span class="v">${Math.min(cap.d + (cap.phase === 'replay' ? 0 : 1), 5)}/5</span></span>
    <span class="chip"><span class="k">session R</span><span class="v ${cap.R > 0 ? 'up' : cap.R < 0 ? 'down' : ''}">${cap.R > 0 ? '+' : ''}${cap.R}R</span></span>
    <span class="chip"><span class="k">loss limit</span><span class="v ${cap.R <= -2 ? 'down' : ''}">−3R</span></span></div>`;
  
  let panel = '';
  if (cap.phase === 'replay') {
    panel = `<div style="font-size:13px;color:var(--faint);margin-top:12px">Tape is printing… decide when it pauses.</div>`;
  } else if (cap.phase === 'decide') {
    panel = `<div style="font-size:15px;margin:14px 0 10px">Tape paused. What's the play?</div>
      <div class="choices"><button class="choice" data-v="up">Go long</button><button class="choice" data-v="down">Go short</button><button class="choice" data-v="chop">Wait — no edge</button></div>`;
  } else if (cap.phase === 'size') {
    panel = `<div style="font-size:15px;margin:14px 0 10px">Right read. Size it: risk <b class="gold">$200</b>, stop <b class="gold">${dec.stop} pt</b> on MNQ ($2/pt).</div>
      <div style="display:flex;gap:9px"><div class="txtin" id="capans-wrap"><span>#</span><input id="capans" inputmode="numeric" placeholder="contracts" autocomplete="off"></div><button class="btn gold" id="capgo">Enter</button></div>`;
  }

  $('#app').innerHTML = `${shell('Session sim', 'capstone · live tape')}
    <div class="card">${candleSvg(cap.candles, cap.i)}${hud}${panel}<div id="capfb"></div></div>`;
  
  $('#back').onclick = () => {
    cleanCapstoneTimer();
    renderHome();
  };

  if (cap.phase === 'decide') {
    $('#app').querySelectorAll('.choice').forEach(b => b.onclick = () => capChoose(b.dataset.v));
  }
  if (cap.phase === 'size') {
    const i = $('#capans');
    i.focus();
    $('#capgo').onclick = () => capSize(i.value);
    i.onkeydown = e => {
      if (e.key === 'Enter') capSize(i.value);
    };
  }
}

export function capChoose(v) {
  const dec = cap.decisions[cap.d];
  dec.read = v;
  dec.readOk = v === dec.truth;
  cap.poss++;
  if (dec.readOk) cap.pts++;
  touchDay();

  if (v !== 'chop') cap.R += dec.readOk ? 2 : -1;

  const why = dec.truth === 'chop' 
    ? (dec.readOk ? 'No edge here — standing aside was the trade.' : 'That was chop — entering no-edge tape costs money.')
    : (dec.readOk ? 'Clean read — the tape was ' + (dec.truth === 'up' ? 'trending up.' : 'trending down.') : (v === 'chop' ? 'That trend was the edge — waiting missed it.' : 'Fought the trend — that\u2019s the fast way to the loss limit.'));
  
  const fb = $('#capfb');
  fb.innerHTML = `<div class="fb ${dec.readOk ? 'pop' : 'shake'}">
    <div class="h">${dec.readOk ? '<span class="up">✓ ' + (v === 'chop' ? 'Patience pays' : 'Good read') + '</span>' : '<span class="down">✕ Wrong read</span>'}</div>
    <div class="why">${why}</div>
  </div>`;
  
  $('#app').querySelectorAll('.choice').forEach(b => {
    b.disabled = true;
    if (b.dataset.v === dec.truth) b.classList.add('right');
    else if (b.dataset.v === v) b.classList.add(dec.readOk ? 'right' : 'wrong');
    else b.classList.add('dim');
  });

  if (dec.readOk && v !== 'chop') {
    const sizeBtn = el(`<button class="btn gold wide" style="margin-top:12px">Proceed to Sizing</button>`);
    sizeBtn.onclick = () => {
      cap.phase = 'size';
      capRender();
    };
    fb.appendChild(sizeBtn);
  } else {
    showCapContinueButton();
  }
}

export function capSize(raw) {
  const dec = cap.decisions[cap.d];
  const cleanInput = raw.trim();
  const v = parseInt(cleanInput, 10);
  
  // Sizing input validation
  if (isNaN(v) || v <= 0 || String(v) !== cleanInput) {
    const wrap = $('#capans-wrap');
    if (wrap) {
      wrap.classList.add('invalid');
      setTimeout(() => wrap.classList.remove('invalid'), 400);
    }
    const inp = $('#capans');
    if (inp) {
      inp.value = '';
      inp.focus();
    }
    return;
  }

  const right = Math.floor(200 / (dec.stop * 2));
  dec.sizeOk = v === right;
  cap.poss++;
  if (dec.sizeOk) cap.pts++;

  $('#capans').disabled = true;
  $('#capgo').style.display = 'none';

  $('#capfb').innerHTML = `<div class="fb ${dec.sizeOk ? 'pop' : 'shake'}">
    <div class="h">${dec.sizeOk ? '<span class="up">✓ Sized right</span>' : '<span class="down">✕ ' + right + ' contracts</span>'}</div>
    <div class="ml">$200 ÷ (${dec.stop} × $2) = ${(200 / (dec.stop * 2)).toFixed(1)} → ${right}</div>
  </div>`;

  showCapContinueButton();
}

function showCapContinueButton() {
  const fb = $('#capfb');
  if (!fb) return;
  const btn = el(`<button class="btn gold wide" style="margin-top:12px">Continue Session</button>`);
  btn.onclick = () => {
    cap.d++;
    if (cap.R <= -3) {
      cap.phase = 'breach';
      cleanCapstoneTimer();
      capResult();
      return;
    }
    if (cap.d >= cap.decisions.length) {
      cap.i = cap.candles.length - 1;
      cap.phase = 'done';
      cleanCapstoneTimer();
      capResult();
      return;
    }
    cap.phase = 'replay';
    capRender();
    capRun();
  };
  fb.appendChild(btn);
}

export function capResult() {
  cleanCapstoneTimer();
  const breach = cap.phase === 'breach', grade = cap.poss ? Math.round(cap.pts / cap.poss * 100) : 0, pass = !breach && grade >= 80;
  S.cap = { cleared: (S.cap && S.cap.cleared) || pass, best: Math.max((S.cap && S.cap.best) || 0, breach ? 0 : grade) };
  save();

  const rows = cap.decisions.filter(d => d.read !== null).map((d, i) => `<div style="display:flex;justify-content:space-between;font-size:13px;padding:6px 0;border-bottom:1px solid var(--line)"><span style="color:var(--mut)">#${i + 1} · ${d.truth === 'chop' ? 'no edge' : 'trend ' + d.truth}</span><span>${d.readOk ? '<span class="up">✓ read</span>' : '<span class="down">✕ read</span>'}${d.sizeOk === null ? '' : d.sizeOk ? ' <span class="up">✓ size</span>' : ' <span class="down">✕ size</span>'}</span></div>`).join('');

  $('#app').innerHTML = `${shell('Session result', 'capstone')}
    <div class="card" style="text-align:center">
      <div class="${pass ? 'pulse' : ''}" style="font-size:34px">${breach ? '<span class="down">⛔</span>' : pass ? '<span class="gold">⬡</span>' : '<span class="down">✕</span>'}</div>
      <div class="pnlbig ${pass ? 'gold' : 'down'}">${breach ? 'BREACH' : grade + '%'}</div>
      <div style="font-size:14px;color:var(--mut);margin-top:4px">${breach ? 'Hit −3R — the session ends, just like a real eval.' : pass ? 'Cleared — you ran a session with discipline.' : '80% to clear. Read first, then size.'} · net ${cap.R > 0 ? '+' : ''}${cap.R}R</div></div>
    <div class="card" style="margin-top:12px"><div style="font-size:12px;color:var(--faint);text-transform:uppercase;letter-spacing:.1em;margin-bottom:4px">Decisions</div>${rows || '<div style="font-size:13px;color:var(--mut)">Session ended before any decision.</div>'}</div>
    <button class="btn gold wide" id="again" style="margin-top:14px">Run another session</button>
    <button class="btn ghost wide" id="home" style="margin-top:10px">Back to map</button>`;

  $('#back').onclick = renderHome;
  $('#home').onclick = renderHome;
  $('#again').onclick = startCap;
}
