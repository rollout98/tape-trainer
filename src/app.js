import { MODULES, SPEC, px } from './data/modules.js';
import {
  S,
  save,
  resetState,
  blank,
  ms,
  dayKey,
  touchDay,
  streakN,
  totalPoints,
  clearedCount,
  rankName,
  acc,
  rnd,
  pick,
  shuffle,
  money,
  fmtHr,
  statClr,
  sessionStatus,
  sessionWhy,
  $,
  el
} from './services/storage.js';
import { CLR, MF } from './services/charts.js';
import { startCap, cleanCapstoneTimer } from './services/capstone.js';

// Configuration
export const REVIEW = true; // Set to false to enforce sequential module locking
const GATE = { acc: 85, min: 8 };

// Router / page state
let cur = 0;
let beat = 0;
let scn = null;
let sStreak = 0;
let startT = 0;
let timerId = null;
let CTX = null;
let exam = null;

// Initialize global phase
window.phase = 'home';

export function unlocked(i) {
  return REVIEW || i === 0 || (MODULES[i - 1] ? ms(MODULES[i - 1].id).cleared : false);
}

function ringSvg(p, locked) {
  const r = 18, c = 2 * Math.PI * r, off = c * (1 - p / 100);
  return `<svg width="42" height="42" viewBox="0 0 42 42"><circle cx="21" cy="21" r="${r}" fill="none" stroke="${CLR.line}" stroke-width="3"/>${locked ? '' : `<circle cx="21" cy="21" r="${r}" fill="none" stroke="${CLR.gold}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 21 21)"/>`}</svg>`;
}

export function shell(title, sub, dots) {
  return `<div class="topnav"><button class="iconbtn" id="back">←</button><div class="t">${title}<small>${sub}</small></div>${dots ? `<div class="dots">${dots}</div>` : ''}</div>`;
}

export function renderHome() {
  window.phase = 'home';
  if (timerId) clearInterval(timerId);
  cleanCapstoneTimer();
  
  const cc = clearedCount();

  // Daily warm-up section
  let warm = '';
  const anyCleared = REVIEW || MODULES.some(M => ms(M.id).cleared);
  const done = S.wuDone === dayKey();
  
  let cal = '<div class="cal">';
  const today = dayKey();
  for (let k = 83; k >= 0; k--) {
    const d = new Date();
    d.setDate(d.getDate() - k);
    const key = dayKey(d);
    cal += `<i class="${S.days && S.days[key] ? 'on' : ''}${key === today ? ' today' : ''}"></i>`;
  }
  cal += '</div>';

  warm = `<div class="tracklbl">Daily</div>
   <button class="modcard ${anyCleared ? '' : 'locked'}" id="warm" ${anyCleared ? '' : 'disabled'}>
     <div class="iconsq">${done ? '✓' : '☀'}</div>
     <div class="mc-body"><div class="mc-name">Daily warm-up</div><div class="mc-sub">${anyCleared ? (done ? 'Done today — streak safe' : '5 quick reps on your weakest skills') : 'Clear your first module to unlock'}</div></div>
     <div class="mc-end">${streakN() ? `<span class="flame">🔥 ${streakN()}</span>` : ''}</div></button>
   <div style="padding:0 2px">${cal}</div>`;

  // Journey map configuration
  const short = ['Mechanics', 'Instrument DNA', 'Sessions', 'Reading price', 'Prob & EV', 'Risk & sizing', 'Discipline'];
  const P = [[120, 54], [300, 124], [120, 194], [300, 264], [120, 334], [300, 404], [120, 474]];
  const CAP = [300, 556], MIX = [96, 556], EXAM = [210, 650], FL = [104, 742], FR = [316, 742];
  
  const gold = CLR.gold, lineC = CLR.line;
  const seg = (a, b, on) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${on ? gold : lineC}" stroke-width="${on ? 2.5 : 2}" ${on ? '' : 'stroke-dasharray="5 5"'} stroke-linecap="round"/>`;
  
  let svg = '';
  for (let i = 0; i < 6; i++) svg += seg(P[i], P[i + 1], ms(MODULES[i].id).cleared);
  svg += seg(P[6], CAP, ms(MODULES[6].id).cleared);
  svg += seg(P[6], MIX, REVIEW || cc >= 3);
  svg += seg(CAP, EXAM, !!(S.cap && S.cap.cleared));
  svg += seg(EXAM, FL, !!(S.exam && S.exam.passed));
  svg += seg(EXAM, FR, !!(S.exam && S.exam.passed));

  let beaconDone = false;
  const node = (xy, r, act, en, cl, glyph, lbl, sub, boss) => {
    const beacon = en && !cl && !beaconDone ? (beaconDone = true, `<circle cx="${xy[0]}" cy="${xy[1]}" r="24" fill="none" stroke="${gold}" stroke-width="2" class="beacon"/>`) : '';
    const fill = cl ? gold : 'var(--panel2)', stroke = cl ? gold : (en ? gold : lineC), txc = cl ? '#15100a' : (en ? gold : 'var(--faint)');
    return `<g ${en ? `data-act="${act}"` : ''} class="${en ? '' : 'locked'}">${beacon}
      <circle cx="${xy[0]}" cy="${xy[1]}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${boss ? 2.5 : 1.5}"/>
      <text x="${xy[0]}" y="${xy[1] + 1}" text-anchor="middle" dominant-baseline="middle" class="nnum" fill="${txc}">${cl ? '✓' : glyph}</text>
      <text x="${xy[0]}" y="${xy[1] + r + 14}" text-anchor="middle" class="nlbl" ${cl ? `fill="${gold}"` : ''}>${lbl}</text>
      ${sub ? `<text x="${xy[0]}" y="${xy[1] + r + 26}" text-anchor="middle" class="nsub">${sub}</text>` : ''}</g>`;
  };

  MODULES.forEach((M, i) => {
    const st = ms(M.id), en = unlocked(i), cl = st.cleared;
    svg += node(P[i], 20, 'mod:' + i, en, cl, en ? String(M.n) : '🔒', short[i], st.answered ? acc(st) + '%' : '');
  });

  svg += node(MIX, 15, 'mix', REVIEW || cc >= 3, false, '⇄', 'Review', S.mix && S.mix.answered ? acc(S.mix) + '%' : '');
  svg += node(CAP, 20, 'cap', REVIEW || cc === 7, !!(S.cap && S.cap.cleared), '▶', 'Session sim', S.cap && !S.cap.cleared ? S.cap.best + '%' : '');
  svg += node(EXAM, 26, 'exam', REVIEW || cc === 7, !!(S.exam && S.exam.passed), '★', 'GRADUATION EXAM', S.exam && !S.exam.passed ? 'best ' + S.exam.best + '%' : '', true);
  
  const forksEn = REVIEW || !!(S.exam && S.exam.passed);
  svg += node(FL, 15, 'fork', forksEn, S.graduate === 'literate', '◻', 'Literate', 'valid finish');
  svg += node(FR, 15, 'fork', forksEn, S.graduate === 'system', '⑂', 'System track', 'real eval path');

  const map = `<div class="tracklbl">The path</div>
   <div class="card" style="padding:8px 4px 2px"><svg class="jmap" width="100%" viewBox="0 0 420 790">${svg}</svg>
   <div style="text-align:center;font-size:11px;color:var(--faint);padding:0 0 10px">tap the glowing node to continue · gold = cleared</div></div>`;

  $('#app').innerHTML = `<div class="statusbar"><div><div class="mark">TA<b>P</b>E</div><div class="rank">${rankName()} · ${cc}/7 cleared${streakN() ? ' · 🔥 ' + streakN() : ''}${S.exam && S.exam.passed ? ' · graduate' : ''}</div></div>
     <div class="ptbox"><div class="lbl">Discipline pts</div><div class="val">${totalPoints().toLocaleString()}</div></div></div>
   <div class="hero"><h1>Learn the tape<br>before you trade it.</h1><p>Seven modules on NQ and GC mechanics. Points come from getting it right — never from pretend profit.</p></div>
   ${warm}${map}
   <div style="text-align:center;margin-top:24px"><button class="btn ghost" id="reset" style="font-size:12px;color:var(--faint)">reset progress</button></div>`;

  const wu = $('#warm');
  if (wu && !wu.disabled) wu.onclick = startWarm;

  $('#app').querySelectorAll('[data-act]').forEach(g => {
    g.onclick = () => {
      const a = g.dataset.act;
      if (a.startsWith('mod:')) openModule(+a.slice(4));
      else if (a === 'mix') startMix();
      else if (a === 'cap') startCap();
      else if (a === 'exam') startExam();
      else if (a === 'fork') renderFork();
    };
  });

  // Assign IDs for automated tooling/scripts compatibility
  const idmap = { mix: 'mix', cap: 'cap', exam: 'exam', fork: 'paths' };
  $('#app').querySelectorAll('[data-act]').forEach(g => {
    const k = idmap[g.dataset.act];
    if (k && !document.getElementById(k)) g.id = k;
  });

  $('#reset').onclick = () => {
    if (confirm('Reset all progress?')) {
      resetState();
      save();
      renderHome();
    }
  };
}

export function openModule(i) {
  cur = i;
  beat = 0;
  scn = null;
  sStreak = 0;
  renderLesson();
}

export function renderLesson() {
  window.phase = 'lesson';
  if (timerId) clearInterval(timerId);
  const M = MODULES[cur];
  const dots = M.lesson.map((_, i) => `<i class="${i === beat ? 'on' : ''}"></i>`).join('');
  const last = beat === M.lesson.length - 1;

  $('#app').innerHTML = `${shell(M.name, 'Module ' + M.n + ' · lesson', dots)}
    <div class="card stage" id="stage"></div>
    <div style="display:flex;gap:10px;margin-top:14px">
      <button class="btn ghost" id="lback" ${beat === 0 ? 'style="visibility:hidden"' : ''}>Back</button>
      <button class="btn ghost" id="skip" style="margin-left:auto">Skip to drill</button>
      <button class="btn gold" id="lnext">${last ? 'Start drill' : 'Next'}</button></div>`;

  M.lesson[beat].render($('#stage'));
  $('#back').onclick = renderHome;
  $('#skip').onclick = startDrill;
  $('#lback').onclick = () => {
    if (beat > 0) {
      beat--;
      renderLesson();
    }
  };
  $('#lnext').onclick = () => {
    if (last) startDrill();
    else {
      beat++;
      renderLesson();
    }
  };
}

export function startDrill() {
  CTX = { kind: 'module', mod: cur, store: ms(MODULES[cur].id), gate: true };
  scn = null;
  sStreak = 0;
  window.phase = 'drill';
  renderDrill();
}

export function startMix() {
  const pool = MODULES.map((m, i) => i).filter(i => REVIEW || ms(MODULES[i].id).cleared);
  if (pool.length < 2) return;
  S.mix = S.mix || { answered: 0, correct: 0, points: 0, best: 0 };
  CTX = { kind: 'mix', pool, mod: pick(pool), store: S.mix, gate: false };
  cur = CTX.mod;
  scn = null;
  sStreak = 0;
  window.phase = 'drill';
  renderDrill();
}

export function startWarm() {
  let seen = MODULES.map((M, i) => ({ i, st: ms(M.id) })).filter(x => x.st.answered > 0);
  if (!seen.length) {
    if (!REVIEW) return;
    seen = MODULES.map((M, i) => ({ i, st: ms(M.id) }));
  }
  const weakest = seen.sort((a, b) => acc(a.st) - acc(b.st)).slice(0, 3).map(x => x.i);
  const queue = [];
  for (let k = 0; k < 5; k++) {
    const m = weakest[k % weakest.length];
    queue.push({ mod: m, scn: MODULES[m].drill.gen() });
  }
  S.wu = S.wu || { answered: 0, correct: 0, points: 0, best: 0 };
  CTX = { kind: 'warm', queue, qi: 0, hits: 0, mod: queue[0].mod, store: S.wu, gate: false };
  cur = CTX.mod;
  scn = queue[0].scn;
  sStreak = 0;
  window.phase = 'drill';
  renderDrill();
}

export function warmResult() {
  if (timerId) clearInterval(timerId);
  S.wuDone = dayKey();
  save();
  $('#app').innerHTML = `${shell('Warm-up done', 'daily')}
   <div class="card" style="text-align:center">
     <div class="flame pulse" style="font-size:34px">🔥</div>
     <div class="pnlbig gold">${streakN()} day${streakN() === 1 ? '' : 's'}</div>
     <div style="font-size:14px;color:var(--mut);margin-top:4px">${CTX.hits}/5 today — weakest skills, kept sharp. Come back tomorrow to keep the flame.</div></div>
   <button class="btn gold wide" id="home" style="margin-top:14px">Back to map</button>`;
  $('#back').onclick = renderHome;
  $('#home').onclick = renderHome;
}

export function renderDrill() {
  const M = MODULES[CTX.mod], st = CTX.store, d = M.drill, mix = CTX.kind === 'mix', warm = CTX.kind === 'warm';
  if (!scn) scn = d.gen();
  const q = d.qFn ? d.qFn(scn) : d.q;
  const facts = (d.factsFn ? d.factsFn(scn) : d.facts(scn)) || [];
  const factsHtml = facts.length ? `<div class="chips">${facts.map(f => `<span class="chip"><span class="k">${f.k}</span><span class="v">${f.v}</span></span>`).join('')}</div>` : '';
  const isChoice = d.input === 'choice' || d.input === 'choiceDyn';
  
  let inputHtml;
  if (isChoice) {
    const ch = d.input === 'choiceDyn' ? d.choicesOf(scn) : d.choices;
    inputHtml = `<div class="choices" id="choices">${ch.map(c => `<button class="choice" data-v="${c.v}">${c.l}</button>`).join('')}</div>`;
  } else {
    inputHtml = `<div style="display:flex;gap:9px"><div class="txtin"><span>$</span><input id="ans" inputmode="text" placeholder="0" autocomplete="off"></div><button class="btn gold" id="check">Check</button></div>`;
  }

  const a = acc(st);
  const meter = (mix || warm)
    ? `<div class="meter"><div class="lab"><span id="acctxt">${st.answered ? 'Accuracy ' + a + '% · ' + st.correct + '/' + st.answered : 'No reps yet'}</span><span>${warm ? 'rep ' + (CTX.qi + 1) + ' of 5' : 'best streak ' + st.best}</span></div>
        <div class="track"><div class="fill" id="fill" style="width:${warm ? Math.round(CTX.qi / 5 * 100) : a}%"></div></div>
        <div class="foot"><span id="unlock" style="font-size:13px;color:var(--faint)">${warm ? 'Spaced review — your weakest skills first' : 'Interleaved practice — name the skill, then answer'}</span>
          <span style="text-align:right"><span class="k" style="font-size:11px;color:var(--faint)">points</span><br><b class="mono gold" id="pts" style="font-size:18px">${st.points.toLocaleString()}</b></span></div></div>`
    : `<div class="meter"><div class="lab"><span id="acctxt">${st.answered ? 'Accuracy ' + a + '% · ' + st.correct + '/' + st.answered : 'No reps yet'}</span><span>gate 85%</span></div>
        <div class="track"><div class="fill" id="fill" style="width:${a}%"></div><div class="gate"></div></div>
        <div class="foot"><span id="unlock" style="font-size:13px;color:${st.cleared ? 'var(--gold)' : 'var(--faint)'}">${st.cleared ? '✓ cleared — next module unlocked' : 'Clear 85% over 8+ reps to advance'}</span>
          <span style="text-align:right"><span class="k" style="font-size:11px;color:var(--faint)">points</span><br><b class="mono gold" id="pts" style="font-size:18px">${st.points.toLocaleString()}</b></span></div></div>`;

  $('#app').innerHTML = `${shell(warm ? 'Daily warm-up' : mix ? 'Mixed review' : M.name, warm ? ((CTX.qi + 1) + ' of 5 · ' + M.name) : mix ? ('interleaved · ' + M.name) : 'Module ' + M.n + ' · drill')}
    <div style="display:flex;justify-content:space-between;margin:2px 2px 10px"><span class="streakpill">streak <b class="mono" id="streak">${sStreak}</b></span><span class="timer" id="timer">0:00</span></div>
    <div class="card">
      ${d.view(scn) ? `<div style="margin-bottom:12px">${d.view(scn)}</div>` : ''}
      ${factsHtml}
      <div style="font-size:15px;margin-bottom:14px">${q}</div>
      ${inputHtml}
      <div id="fb"></div>
      ${meter}
    </div>`;

  $('#back').onclick = renderHome;
  
  startT = Date.now();
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => {
    if (window.phase === 'drill') {
      const s = Math.floor((Date.now() - startT) / 1000);
      const t = $('#timer');
      if (t) t.textContent = '0:' + (s < 10 ? '0' : '') + s;
    }
  }, 250);

  if (isChoice) {
    $('#choices').querySelectorAll('.choice').forEach(b => b.onclick = () => gradeCheck(b.dataset.v, b));
  } else {
    const inp = $('#ans');
    inp.focus();
    $('#check').onclick = () => gradeCheck(inp.value);
    inp.onkeydown = e => {
      if (e.key === 'Enter') gradeCheck(inp.value);
    };
  }
}

export function gradeCheck(raw, btn) {
  const M = MODULES[CTX.mod], st = CTX.store, d = M.drill, correct = d.correct(scn);
  let ok;
  if (d.input === 'num') {
    const v = parseFloat(('' + raw).replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, ''));
    if (isNaN(v)) {
      $('#ans').focus();
      return;
    }
    ok = Math.abs(v - correct) <= (d.tol || 0) + 1e-9;
  } else {
    ok = raw === correct;
  }

  const elapsed = Math.floor((Date.now() - startT) / 1000);
  st.answered++;
  if (ok) st.correct++;
  touchDay();

  sStreak = ok ? sStreak + 1 : 0;
  st.best = Math.max(st.best, sStreak);

  let gain = 0;
  if (ok) {
    gain = 100 + Math.max(0, 40 - elapsed * 4);
    st.points += gain;
  }

  const wasCleared = !!st.cleared;
  if (CTX.gate && !st.cleared && st.answered >= GATE.min && acc(st) >= GATE.acc) {
    st.cleared = true;
  }
  save();

  const st2 = $('#streak');
  if (st2) st2.textContent = sStreak;
  
  const a = acc(st);
  $('#fill').style.width = a + '%';
  $('#acctxt').textContent = 'Accuracy ' + a + '% · ' + st.correct + '/' + st.answered;
  $('#pts').textContent = st.points.toLocaleString();

  if (d.input === 'num') {
    $('#ans').disabled = true;
    $('#check').style.display = 'none';
  } else {
    $('#choices').querySelectorAll('.choice').forEach(b => {
      const v = b.dataset.v;
      b.disabled = true;
      if (v === correct) b.classList.add('right');
      else if (b === btn) b.classList.add('wrong');
      else b.classList.add('dim');
    });
  }

  const rv = d.reveal(scn);
  const head = ok ? `<span class="up">✓ Correct${d.input === 'num' ? ' — ' + d.fmt(scn) : ''}</span>` : `<span class="down">✕ ${d.input === 'num' ? 'Answer was ' + d.fmt(scn) : d.fmt(scn)}</span>`;
  
  const fb = $('#fb');
  fb.innerHTML = `<div class="fb ${ok ? 'pop' : 'shake'}"><div class="h">${head}${gain ? `<span class="mono gold" style="margin-left:auto;font-size:13px">+${gain}</span>` : ''}</div>
     ${rv.lines.map(l => `<div class="ml">${l}</div>`).join('')}
     <div class="why">${rv.why}</div>
     <button class="btn gold wide" id="next" style="margin-top:11px">Next rep</button></div>`;

  $('#next').onclick = () => {
    if (CTX.kind === 'warm') {
      if (ok) CTX.hits++;
      CTX.qi++;
      if (CTX.qi >= 5) {
        warmResult();
        return;
      }
      CTX.mod = CTX.queue[CTX.qi].mod;
      cur = CTX.mod;
      scn = CTX.queue[CTX.qi].scn;
      window.phase = 'drill';
      renderDrill();
      return;
    }
    if (CTX.kind === 'mix') {
      CTX.mod = pick(CTX.pool);
      cur = CTX.mod;
    }
    scn = MODULES[CTX.mod].drill.gen();
    window.phase = 'drill';
    renderDrill();
  };

  if (CTX.gate && !wasCleared && st.cleared) {
    const u = $('#unlock');
    u.textContent = '✓ cleared — next module unlocked';
    u.style.color = 'var(--gold)';
    const c = el(`<div class="cleared pulse">⬡ Module ${M.n} cleared — you held the gate. Next module unlocked.</div>`);
    fb.appendChild(c);
  }
  window.phase = 'reveal';
}

export function buildExam() {
  const base = [];
  while (base.length < 20) {
    MODULES.forEach((m, i) => {
      if (base.length < 20) base.push(i);
    });
  }
  return shuffle(base).map(i => ({ mod: i, scn: MODULES[i].drill.gen() }));
}

export function startExam() {
  exam = { i: 0, n: 20, items: buildExam(), correct: 0, per: {}, t0: Date.now() };
  window.phase = 'exam';
  renderExamQ();
}

export function renderExamQ() {
  const it = exam.items[exam.i], M = MODULES[it.mod], d = M.drill, scn = it.scn;
  const q = d.qFn ? d.qFn(scn) : d.q;
  const facts = (d.factsFn ? d.factsFn(scn) : d.facts(scn)) || [];
  const factsHtml = facts.length ? `<div class="chips">${facts.map(f => `<span class="chip"><span class="k">${f.k}</span><span class="v">${f.v}</span></span>`).join('')}</div>` : '';
  const isChoice = d.input === 'choice' || d.input === 'choiceDyn';
  
  let inputHtml;
  if (isChoice) {
    const ch = d.input === 'choiceDyn' ? d.choicesOf(scn) : d.choices;
    inputHtml = `<div class="choices" id="choices">${ch.map(c => `<button class="choice" data-v="${c.v}">${c.l}</button>`).join('')}</div>`;
  } else {
    inputHtml = `<div style="display:flex;gap:9px"><div class="txtin"><span>$</span><input id="ans" inputmode="text" placeholder="0" autocomplete="off"></div><button class="btn gold" id="check">Answer</button></div>`;
  }

  $('#app').innerHTML = `${shell('Graduation exam', 'no hints · ' + (exam.i + 1) + ' of ' + exam.n)}
    <div class="track" style="margin:4px 2px 12px"><div class="fill" style="width:${Math.round(exam.i / exam.n * 100)}%"></div></div>
    <div class="card">
      <div style="font-size:11px;color:var(--faint);text-transform:uppercase;letter-spacing:.1em;margin-bottom:8px">${M.name}</div>
      ${d.view(scn) ? `<div style="margin-bottom:12px">${d.view(scn)}</div>` : ''}
      ${factsHtml}
      <div style="font-size:15px;margin-bottom:14px">${q}</div>
      ${inputHtml}
    </div>`;

  $('#back').onclick = () => {
    if (confirm('Leave the exam? This attempt is lost.')) renderHome();
  };

  if (isChoice) {
    $('#choices').querySelectorAll('.choice').forEach(b => b.onclick = () => examAnswer(b.dataset.v));
  } else {
    const inp = $('#ans');
    inp.focus();
    $('#check').onclick = () => examAnswer(inp.value);
    inp.onkeydown = e => {
      if (e.key === 'Enter') examAnswer(inp.value);
    };
  }
}

export function examAnswer(raw) {
  const it = exam.items[exam.i], d = MODULES[it.mod].drill, correct = d.correct(it.scn);
  let ok;
  if (d.input === 'num') {
    const v = parseFloat(('' + raw).replace(/[−–]/g, '-').replace(/[^0-9.\-]/g, ''));
    if (isNaN(v)) {
      $('#ans').focus();
      return;
    }
    ok = Math.abs(v - correct) <= (d.tol || 0) + 1e-9;
  } else {
    ok = raw === correct;
  }

  const p = exam.per[it.mod] || (exam.per[it.mod] = { c: 0, t: 0 });
  p.t++;
  if (ok) {
    p.c++;
    exam.correct++;
  }
  touchDay();

  exam.i++;
  if (exam.i >= exam.n) renderExamResult();
  else renderExamQ();
}

export function renderExamResult() {
  const pct = Math.round(exam.correct / exam.n * 100), pass = pct >= 90, secs = Math.round((Date.now() - exam.t0) / 1000);
  S.exam = { passed: (S.exam && S.exam.passed) || pass, best: Math.max((S.exam && S.exam.best) || 0, pct) };
  save();

  let rows = '';
  MODULES.forEach((M, i) => {
    const p = exam.per[i] || { c: 0, t: 0 }, r = p.t ? Math.round(p.c / p.t * 100) : 0, weak = p.t && r < 70;
    rows += `<div style="display:flex;align-items:center;gap:10px;margin:7px 0"><div style="flex:1"><div style="font-size:13px">${M.name}</div><div class="track" style="margin-top:4px"><div class="fill" style="width:${r}%;background:${weak ? CLR.down : CLR.gold}"></div></div></div><div class="mono" style="font-size:12px;color:var(--mut);width:42px;text-align:right">${p.c}/${p.t}</div></div>`;
  });

  const weak = MODULES.filter((M, i) => {
    const p = exam.per[i];
    return p && p.t && p.c / p.t < 0.7;
  }).map(M => M.name);

  $('#app').innerHTML = `${shell('Exam result', 'graduation')}
    <div class="card" style="text-align:center">
      <div class="${pass ? 'pulse' : ''}" style="font-size:34px">${pass ? '<span class="gold">⬡</span>' : '<span class="down">✕</span>'}</div>
      <div class="pnlbig ${pass ? 'gold' : 'down'}">${pct}%</div>
      <div style="font-size:14px;color:var(--mut);margin-top:4px">${pass ? 'Passed — you cleared the bar.' : '90% needed to pass.'} · ${exam.correct}/${exam.n} · ${secs}s</div></div>
    <div class="card" style="margin-top:12px"><div style="font-size:12px;color:var(--faint);text-transform:uppercase;letter-spacing:.1em;margin-bottom:6px">By module</div>${rows}</div>
    ${pass ? `<button class="btn gold wide" id="paths" style="margin-top:14px">See your paths →</button>` : `<div class="card" style="margin-top:12px;font-size:13px;color:var(--mut)">Sharpen these, then retry: <b style="color:var(--tx)">${weak.join(', ') || 'run the mixed review'}</b>.</div><button class="btn gold wide" id="retry" style="margin-top:12px">Retry exam</button>`}
    <button class="btn ghost wide" id="home" style="margin-top:10px">Back to map</button>`;

  $('#back').onclick = renderHome;
  $('#home').onclick = renderHome;
  const r = $('#retry');
  if (r) r.onclick = startExam;
  const pa = $('#paths');
  if (pa) pa.onclick = renderFork;
}

export function renderFork() {
  window.phase = 'fork';
  $('#app').innerHTML = `${shell('Your paths', 'core cleared')}
    <div class="hero" style="padding-top:8px"><h1>You cleared the core.</h1><p>You can read NQ and GC, size risk, and hold discipline. Two ways forward:</p></div>
    <div class="card" style="border-color:#2f3a2c;margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center"><div class="mc-name">Stop here</div><span class="badge" style="color:var(--up);border-color:var(--up-dim);background:var(--up-dim)">valid finish</span></div>
      <p style="font-size:13px;color:var(--mut);margin:8px 0 0">You're market-literate — mechanics, behavior, sessions, structure, probability, risk, discipline. A real, transferable foundation, and no real money required.</p>
      <button class="btn ghost wide" id="stop" style="margin-top:12px">Take the graduate badge</button></div>
    <div class="card" style="border-color:var(--gold-dim)"><div style="display:flex;justify-content:space-between;align-items:center"><div class="mc-name gold">Continue to the system track</div><span class="badge">next</span></div>
      <p style="font-size:13px;color:var(--mut);margin:8px 0 0">Learn one complete, rule-based edge end to end → sim rehearsal under real eval rules → a real eval. Where a defined system enters, and the only path that ends in real money.</p>
      <button class="btn gold wide" id="go" style="margin-top:12px">Continue →</button></div>
    <button class="btn ghost wide" id="home" style="margin-top:14px">Back to map</button>`;

  $('#back').onclick = renderHome;
  $('#home').onclick = renderHome;

  $('#stop').onclick = () => {
    S.graduate = 'literate';
    save();
    $('#app').innerHTML = `${shell('Graduate', 'market-literate')}<div class="card" style="text-align:center"><div class="gold pulse" style="font-size:38px">⬡</div><div class="mc-name" style="margin-top:8px">Market-literate graduate</div><p style="font-size:13px;color:var(--mut);margin-top:8px">You finished the core with a real foundation. If you ever want to trade for real, the system track is waiting.</p><button class="btn gold wide" id="h2" style="margin-top:14px">Back to map</button></div>`;
    $('#back').onclick = renderHome;
    $('#h2').onclick = renderHome;
  };

  $('#go').onclick = () => {
    S.graduate = 'system';
    save();
    $('#app').innerHTML = `${shell('System track', 'coming next')}<div class="card"><div class="mc-name gold">The system track is next to build</div><p style="font-size:13px;color:var(--mut);margin-top:8px">Beyond this prototype: a defined rule-based edge, a guided-rep stage, a full-session sim, then an eval rehearsal that mirrors real prop rules — earning your way to a real eval attempt.</p><div class="well" style="margin-top:12px;font-size:13px;color:var(--faint)">From here, lessons unlock only as you prove discipline — and only this track ends in real money.</div><button class="btn gold wide" id="h3" style="margin-top:14px">Back to map</button></div>`;
    $('#back').onclick = renderHome;
    $('#h3').onclick = renderHome;
  };
}

// Initial Bootstrapping
renderHome();
