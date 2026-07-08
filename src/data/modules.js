import { VOCAB } from './vocab.js';
import { VIDEOS } from './videos.js';
import { EXTRA } from './extra.js';
import { CLR, MF, driftChart, shapeChart } from '../services/charts.js';
import {
  money,
  rnd,
  pick,
  shuffle,
  fmtHr,
  statClr,
  sessionStatus,
  sessionWhy,
  el
} from '../services/storage.js';

export const SPEC = {
  MNQ: { perPt: 2, tick: 0.25, tickVal: 0.5, dec: 2 },
  MGC: { perPt: 10, tick: 0.10, tickVal: 1, dec: 1 }
};

export const px = (inst, v) => v.toFixed(SPEC[inst].dec);

export const MODULES = [
  {
    id: 'mech',
    n: 1,
    name: 'Contract mechanics',
    sub: 'What a move costs in dollars',
    track: 'Know the instrument',
    lesson: [
      {
        render(h) {
          let inst = 'MNQ';
          const draw = () => {
            const c = {
              MNQ: { e: 20000, t: 0.25, tv: 0.5, pp: 2, d: 2, half: 30 },
              MGC: { e: 2350, t: 0.10, tv: 1, pp: 10, d: 1, half: 10 }
            }[inst];
            h.innerHTML = `<h3 class="lh">Every tick is money</h3>
             <div class="tgrow"><button class="tg ${inst === 'MNQ' ? 'on' : ''}" data-i="MNQ">MNQ · Nasdaq</button><button class="tg ${inst === 'MGC' ? 'on' : ''}" data-i="MGC">MGC · gold</button></div>
             <div class="row"><span class="k">tick size</span><span class="v">${c.t.toFixed(2)}</span></div>
             <div class="row"><span class="k">tick value</span><span class="v">$${c.tv.toFixed(2)}</span></div>
             <div class="row"><span class="k">${inst === 'MNQ' ? 'per point' : 'per $1 of gold'}</span><span class="v gold">$${c.pp.toFixed(2)}</span></div>
             <div class="well"><div style="font-size:13px;color:var(--mut);margin-bottom:11px">Long 1 ${inst} from <span class="mono" style="color:var(--tx)">${c.e.toFixed(c.d)}</span> — drag the price</div>
              <input type="range" id="px" min="${c.e - c.half}" max="${c.e + c.half}" step="${c.t}" value="${c.e}">
              <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:12px">
               <div><div class="k" style="font-size:11px;color:var(--faint)">price now</div><div id="pxv" class="mono" style="font-size:16px">—</div></div>
               <div style="text-align:right"><div class="k" style="font-size:11px;color:var(--faint)">open P&L</div><div id="pnl" class="pnlbig">—</div></div></div>
              <div id="ml" class="mono" style="font-size:13px;color:var(--mut);margin-top:6px"></div></div>`;
            h.querySelectorAll('.tg').forEach(b => b.onclick = () => { inst = b.dataset.i; draw(); });
            const sl = h.querySelector('#px');
            const up = () => {
              const cur = +sl.value, mv = cur - c.e, pnl = mv * c.pp;
              h.querySelector('#pxv').textContent = cur.toFixed(c.d);
              const p = h.querySelector('#pnl');
              p.textContent = money(pnl, inst === 'MNQ' ? 2 : 0);
              p.className = 'pnlbig ' + (pnl > 0 ? 'up' : pnl < 0 ? 'down' : '');
              const ticks = Math.round(Math.abs(mv) / c.t), dd = inst === 'MNQ' ? 2 : 0;
              h.querySelector('#ml').innerHTML = inst === 'MNQ' ?
                `${ticks} ticks × $0.50 = ${money(pnl, dd)}<br>${Math.abs(mv).toFixed(2)} pt × $2.00 = ${money(pnl, dd)}` :
                `${ticks} ticks × $1.00 = ${money(pnl, dd)}<br>$${Math.abs(mv).toFixed(1)} move × $10 = ${money(pnl, dd)}`;
            };
            sl.oninput = up;
            up();
          };
          draw();
        }
      },
      {
        render(h) {
          let r = 0;
          const steps = [
            'Price moved 12 points against you (20,150.00 → 20,138.00).',
            'Each MNQ point is worth $2. So 12 × $2 = $24 per contract.',
            'You hold 2 contracts: 2 × $24 = $48. Long, price fell → −$48.'
          ];
          const draw = () => {
            let html = `<h3 class="lh">Worked example</h3><p class="lead">Long 2 MNQ from 20,150.00, now 20,138.00</p>`;
            for (let i = 0; i <= r && i < 3; i++) html += `<div class="well" style="margin-top:8px"><span class="gold mono">${i + 1}.</span> ${steps[i]}</div>`;
            if (r < 2) html += `<button class="btn ghost" id="nx" style="margin-top:10px">Show next step</button>`;
            else html += `<div class="well" style="margin-top:8px;border-color:var(--gold-dim);color:var(--gold)">Open P&L = −$48.00</div>`;
            h.innerHTML = html;
            const b = h.querySelector('#nx');
            if (b) b.onclick = () => { r++; draw(); };
          };
          draw();
        }
      },
      {
        render(h) {
          const bar = (l, v, ht, c) => `<div style="flex:1;text-align:center"><div style="height:120px;display:flex;align-items:flex-end;justify-content:center"><div style="width:50px;height:${ht}px;background:${c};border-radius:6px 6px 0 0"></div></div><div class="mono" style="font-size:17px;margin-top:8px">−$${v}</div><div style="font-size:12px;color:var(--mut)">${l}</div></div>`;
          h.innerHTML = `<h3 class="lh">Micro vs full size</h3><p class="lead">Same trade — down 12 points, 2 lots:</p><div style="display:flex;gap:16px;align-items:flex-end">${bar('2 MNQ (micro)', 48, 12, 'var(--up)')}${bar('2 NQ (full)', 480, 120, 'var(--down)')}</div><div class="well" style="margin-top:16px;color:var(--tx)">Same chart. 10× the damage. That gap is why you learn on micros.</div>`;
        }
      }
    ],
    drill: {
      gen() {
        const inst = pick(['MNQ', 'MGC']), contracts = rnd(1, 3), lng = Math.random() < .5;
        let e, cur, pp;
        if (inst === 'MNQ') {
          pp = 2;
          e = rnd(78000, 86000) * .25;
          const m = rnd(2, 30), d = Math.random() < .5;
          cur = e + (d ? -m : m);
        } else {
          pp = 10;
          e = rnd(23000, 27500) * .1;
          const dm = rnd(10, 120), d = Math.random() < .5;
          cur = +(e + (d ? -dm * .1 : dm * .1)).toFixed(1);
        }
        const delta = cur - e, pnl = Math.round((lng ? 1 : -1) * delta * pp * contracts);
        return { inst, contracts, lng, entry: +e.toFixed(SPEC[inst].dec), current: +cur.toFixed(SPEC[inst].dec), pnl, win: pnl > 0 };
      },
      view(s) { return driftChart(s.entry, s.current, s.win, SPEC[s.inst].dec); },
      facts(s) { return [{ k: 'position', v: (s.lng ? 'Long' : 'Short') + ' ' + s.contracts + ' ' + s.inst }, { k: 'entry', v: px(s.inst, s.entry) }, { k: 'now', v: px(s.inst, s.current) }]; },
      q: 'Your open P&L? (use − for a loss)',
      input: 'num',
      correct: s => s.pnl,
      tol: 0,
      fmt(s) { return money(s.pnl, 0); },
      reveal(s) {
        const moved = Math.abs(s.current - s.entry);
        let l1, l2;
        if (s.inst === 'MNQ') {
          const p = Math.round(moved);
          l1 = `${p} pt × $2 × ${s.contracts} = $${p * 2 * s.contracts}`;
          l2 = `= ${p * 4} ticks × $0.50 × ${s.contracts}`;
        } else {
          const d = +moved.toFixed(1);
          l1 = `$${d.toFixed(1)} × $10 × ${s.contracts} = $${Math.round(d * 10 * s.contracts)}`;
          l2 = `= ${Math.round(d * 10)} ticks × $1.00 × ${s.contracts}`;
        }
        return { lines: [l1, l2], why: `${s.lng ? 'long' : 'short'} + price ${s.current > s.entry ? 'up' : 'down'} = ${s.pnl >= 0 ? 'gain' : 'loss'}` };
      }
    }
  },
  {
    id: 'dna',
    n: 2,
    name: 'Instrument DNA',
    sub: 'How NQ and GC each behave',
    track: 'Know the instrument',
    lesson: [
      {
        render(h) {
          h.innerHTML = `<h3 class="lh">Two different animals</h3>
            <div class="well" style="border-color:#2f3a2c"><div style="font-weight:500;margin-bottom:6px">NQ — Nasdaq index</div><div style="font-size:13px;color:var(--mut);line-height:1.7">Equity-index momentum. Anchored to the 8:30 CT cash open, impulsive, trends hard, then thins out and chops overnight.</div></div>
            <div class="well" style="border-color:#3a3320"><div style="font-weight:500;margin-bottom:6px">GC — Gold</div><div style="font-size:13px;color:var(--mut);line-height:1.7">A safe-haven metal. Reacts to rates and the US dollar, grinds and reverses on macro, and stays liquid nearly around the clock through Asia and London.</div></div>
            <div style="font-size:13px;color:var(--faint);margin-top:12px">You don't trade gold the way you trade the Nasdaq. The drill gives you a behavior — you name the instrument.</div>`;
        }
      }
    ],
    drill: {
      traits: [
        { t: 'Most active right at the 8:30 CT US cash open', a: 'NQ' },
        { t: 'Carries the overnight move through Asia and London', a: 'GC' },
        { t: 'Whips around on rate and US-dollar headlines', a: 'GC' },
        { t: 'Impulsive momentum tied to the stock market', a: 'NQ' },
        { t: 'Thins out and chops after the US close', a: 'NQ' },
        { t: 'A safe-haven metal that grinds and reverses', a: 'GC' },
        { t: 'Driven by tech and equity-index sentiment', a: 'NQ' },
        { t: 'Stays liquid almost around the clock', a: 'GC' }
      ],
      gen() { return { tr: pick(this.traits) }; },
      view(s) { return ''; },
      facts(s) { return []; },
      qFn: s => s.tr.t,
      input: 'choice',
      choices: [{ l: 'NQ · Nasdaq', v: 'NQ' }, { l: 'GC · gold', v: 'GC' }],
      correct: s => s.tr.a,
      fmt(s) { return s.tr.a === 'NQ' ? 'NQ · Nasdaq' : 'GC · gold'; },
      reveal(s) { return { lines: [], why: s.tr.a === 'NQ' ? 'Equity-index behavior → Nasdaq.' : 'Macro / safe-haven behavior → gold.' }; }
    }
  },
  {
    id: 'clock',
    n: 3,
    name: 'Sessions & the clock',
    sub: 'When each instrument is alive',
    track: 'Know the instrument',
    lesson: [
      {
        render(h) {
          const bands = [
            ['Asia', 0, 2, '#7FB3D5'],
            ['London', 2, 5, '#A8C97F'],
            ['', 5, 7, '#3a4654'],
            ['NY open', 8.5, 11, '#E8B24A'],
            ['', 11, 18, '#3a4654'],
            ['Asia', 18, 24, '#7FB3D5']
          ];
          const draw = hr => {
            const stat = (inst) => sessionStatus(inst, hr);
            let bh = '';
            bands.forEach(b => {
              const x = b[1] / 24 * 100, w = (b[2] - b[1]) / 24 * 100;
              bh += `<div class="band" style="left:${x}%;width:${w}%;background:${b[3]}">${b[0]}</div>`;
            });
            h.innerHTML = `<h3 class="lh">The 24-hour clock (CT)</h3><p class="lead">Drag across the day. See when each market is worth trading.</p>
               <div class="tl">${bh}<div class="mk" style="left:${hr / 24 * 100}%"></div></div>
               <input type="range" id="hr" min="0" max="23.5" step="0.5" value="${hr}">
               <div class="chips" style="margin-top:14px"><span class="chip"><span class="k">time</span><span class="v">${fmtHr(hr)} CT</span></span>
                <span class="chip"><span class="k">NQ</span><span class="v ${statClr(stat('MNQ'))}">${stat('MNQ')}</span></span>
                <span class="chip"><span class="k">GC</span><span class="v ${statClr(stat('MGC'))}">${stat('MGC')}</span></span></div>`;
            h.querySelector('#hr').oninput = e => draw(+e.target.value);
          };
          draw(9);
        }
      }
    ],
    drill: {
      gen() {
        const inst = pick(['MNQ', 'MGC']), hr = pick([1, 2.5, 3.5, 7, 8.5, 9.5, 11, 13, 14.5, 18, 20, 22, 0.5]);
        return { inst, hr, a: sessionStatus(inst, hr) };
      },
      view(s) { return ''; },
      facts(s) { return [{ k: 'time', v: fmtHr(s.hr) + ' CT' }, { k: 'instrument', v: s.inst === 'MNQ' ? 'NQ' : 'GC' }]; },
      q: 'Good time to trade this?',
      input: 'choice',
      choices: [{ l: 'Prime', v: 'Prime' }, { l: 'Marginal', v: 'Marginal' }, { l: 'Avoid', v: 'Avoid' }],
      correct: s => s.a,
      fmt(s) { return s.a; },
      reveal(s) { return { lines: [], why: sessionWhy(s.inst, s.hr, s.a) }; }
    }
  },
  {
    id: 'read',
    n: 4,
    name: 'Reading price',
    sub: 'Trend, range, or chop',
    track: 'Read & reason',
    lesson: [
      {
        render(h) {
          h.innerHTML = `<h3 class="lh">Three shapes</h3><p class="lead">Before any setup, you name what price is doing.</p>
            <div class="well">${shapeChart('Uptrend')}<div style="font-size:13px;color:var(--mut);margin-top:8px"><b style="color:var(--tx)">Uptrend</b> — higher highs and higher lows, stair-stepping up.</div></div>
            <div class="well">${shapeChart('Downtrend')}<div style="font-size:13px;color:var(--mut);margin-top:8px"><b style="color:var(--tx)">Downtrend</b> — lower highs and lower lows, grinding down.</div></div>
            <div class="well">${shapeChart('Range')}<div style="font-size:13px;color:var(--mut);margin-top:8px"><b style="color:var(--tx)">Range</b> — bouncing between a floor and ceiling, no direction.</div></div>`;
        }
      }
    ],
    drill: {
      gen() { const k = pick(['Uptrend', 'Downtrend', 'Range']); return { kind: k, svg: shapeChart(k) }; },
      view(s) { return s.svg; },
      facts(s) { return []; },
      q: 'What is price doing?',
      input: 'choice',
      choices: [{ l: 'Uptrend', v: 'Uptrend' }, { l: 'Downtrend', v: 'Downtrend' }, { l: 'Range', v: 'Range' }],
      correct: s => s.kind,
      fmt(s) { return s.kind; },
      reveal(s) { return { lines: [], why: { Uptrend: 'Higher highs and higher lows = uptrend.', Downtrend: 'Lower highs and lower lows = downtrend.', Range: 'No higher highs or lower lows = range.' }[s.kind] }; }
    }
  },
  {
    id: 'ev',
    n: 5,
    name: 'Probability & EV',
    sub: 'Win rate, R, and expectancy',
    track: 'Read & reason',
    lesson: [
      {
        render(h) {
          let wr = 40, r = 2;
          const draw = () => {
            const ev = (wr / 100 * r - (1 - wr / 100) * 1);
            h.innerHTML = `<h3 class="lh">Expectancy, not win rate</h3><p class="lead">A low win rate can print. A high one can bleed. The math is what matters.</p>
               <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mut)"><span>win rate</span><span class="mono">${wr}%</span></div>
               <input type="range" id="wr" min="20" max="80" step="5" value="${wr}">
               <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mut);margin-top:12px"><span>reward per win</span><span class="mono">+${r}R</span></div>
               <input type="range" id="r" min="0.5" max="3" step="0.5" value="${r}">
               <div class="well" style="margin-top:14px;text-align:center"><div class="k" style="font-size:11px;color:var(--faint);text-transform:uppercase">expectancy / trade</div>
                <div class="pnlbig ${ev > 0 ? 'up' : ev < 0 ? 'down' : ''}" style="margin-top:4px">${ev >= 0 ? '+' : '−'}${Math.abs(ev).toFixed(2)}R</div>
                <div class="mono" style="font-size:12px;color:var(--mut);margin-top:4px">${wr}%×${r} − ${100 - wr}%×1</div></div>
               <button class="btn ghost wide" id="run" style="margin-top:12px">Run 100 trades</button>
               <div id="eq" style="margin-top:10px"></div>`;
            h.querySelector('#wr').oninput = e => { wr = +e.target.value; draw(); };
            h.querySelector('#r').oninput = e => { r = +e.target.value; draw(); };
            h.querySelector('#run').onclick = () => {
              let bal = 0, mn = 0, mx = 0, pts = [[0, 0]];
              for (let i = 1; i <= 100; i++) {
                bal += Math.random() < wr / 100 ? r : -1;
                mn = Math.min(mn, bal);
                mx = Math.max(mx, bal);
                pts.push([i, bal]);
              }
              const span = Math.max(2, mx - mn), poly = pts.map(p => [22 + 276 * (p[0] / 100), 104 - ((p[1] - mn) / span) * 92]).map(p => [Math.round(p[0]), Math.round(p[1])].join(',')).join(' ');
              h.querySelector('#eq').innerHTML = `<div class="well"><svg width="100%" viewBox="0 0 320 116"><line x1="22" x2="298" y1="${Math.round(104 - ((0 - mn) / span) * 92)}" y2="${Math.round(104 - ((0 - mn) / span) * 92)}" stroke="${CLR.line}" stroke-dasharray="3 3"/><polyline points="${poly}" fill="none" stroke="${bal >= 0 ? CLR.up : CLR.down}" stroke-width="2"/></svg><div class="mono" style="font-size:12px;color:var(--mut);margin-top:6px">ended ${bal >= 0 ? '+' : ''}${bal.toFixed(1)}R — one run of 100. Run it again, watch it swing.</div></div>`;
            };
          };
          draw();
        }
      }
    ],
    drill: {
      gen() {
        const wr = pick([30, 40, 50, 60]), r = pick([1, 1.5, 2, 3]), lr = 1;
        const ev = +(wr / 100 * r - (1 - wr / 100) * lr).toFixed(2);
        return { wr, r, lr, ev };
      },
      view(s) { return ''; },
      facts(s) { return [{ k: 'win rate', v: s.wr + '%' }, { k: 'win', v: '+' + s.r + 'R' }, { k: 'loss', v: '−' + s.lr + 'R' }]; },
      q: 'Expectancy per trade, in R? (2 decimals, − if negative)',
      input: 'num',
      correct: s => s.ev,
      tol: 0.05,
      fmt(s) { return (s.ev >= 0 ? '+' : '−') + Math.abs(s.ev).toFixed(2) + 'R'; },
      reveal(s) { return { lines: [`${s.wr}% × ${s.r} = ${(s.wr / 100 * s.r).toFixed(2)}`, `${100 - s.wr}% × ${s.lr} = ${((1 - s.wr / 100) * s.lr).toFixed(2)}`, `EV = ${(s.wr / 100 * s.r).toFixed(2)} − ${((1 - s.wr / 100) * s.lr).toFixed(2)} = ${s.ev >= 0 ? '+' : '−'}${Math.abs(s.ev).toFixed(2)}R`], why: s.ev > 0 ? 'Positive expectancy — worth trading over many reps.' : s.ev < 0 ? 'Negative expectancy — a guaranteed slow bleed.' : 'Break-even — no edge.' }; }
    }
  },
  {
    id: 'risk',
    n: 6,
    name: 'Risk & sizing',
    sub: 'Size to the stop',
    track: 'Survive & sustain',
    lesson: [
      {
        render(h) {
          let inst = 'MNQ', risk = 200, stop = 10;
          const draw = () => {
            const pp = SPEC[inst].perPt, perC = stop * pp, c = Math.floor(risk / perC);
            h.innerHTML = `<h3 class="lh">Size comes from the stop</h3><p class="lead">You don't pick contracts then hope. You set risk, measure the stop, and the size falls out.</p>
               <div class="tgrow"><button class="tg ${inst === 'MNQ' ? 'on' : ''}" data-i="MNQ">MNQ</button><button class="tg ${inst === 'MGC' ? 'on' : ''}" data-i="MGC">MGC</button></div>
               <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mut)"><span>risk budget</span><span class="mono">$${risk}</span></div>
               <input type="range" id="risk" min="50" max="600" step="50" value="${risk}">
               <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--mut);margin-top:12px"><span>stop distance</span><span class="mono">${inst === 'MNQ' ? stop + ' pt' : '$' + stop}</span></div>
               <input type="range" id="stop" min="${inst === 'MNQ' ? 5 : 1}" max="${inst === 'MNQ' ? 20 : 6}" step="1" value="${stop}">
               <div class="well" style="margin-top:14px;text-align:center"><div class="k" style="font-size:11px;color:var(--faint);text-transform:uppercase">position size</div>
                <div class="pnlbig gold" style="margin-top:4px">${c} ${inst}</div>
                <div class="mono" style="font-size:12px;color:var(--mut);margin-top:4px">$${risk} ÷ (${stop} × $${pp}) = ${(risk / perC).toFixed(1)} → ${c}</div></div>`;
            h.querySelectorAll('.tg').forEach(b => b.onclick = () => { inst = b.dataset.i; stop = inst === 'MNQ' ? 10 : 3; draw(); });
            h.querySelector('#risk').oninput = e => { risk = +e.target.value; draw(); };
            h.querySelector('#stop').oninput = e => { stop = +e.target.value; draw(); };
          };
          draw();
        }
      }
    ],
    drill: {
      gen() {
        let inst, risk, stop, c, pp;
        do {
          inst = pick(['MNQ', 'MGC']);
          risk = pick([100, 150, 200, 300, 500]);
          pp = SPEC[inst].perPt;
          stop = inst === 'MNQ' ? pick([5, 8, 10, 12, 15]) : pick([1, 2, 3, 4, 5]);
          c = Math.floor(risk / (stop * pp));
        } while (c < 1 || c > 30);
        return { inst, risk, stop, pp, c };
      },
      view(s) { return ''; },
      facts(s) { return [{ k: 'risk budget', v: '$' + s.risk }, { k: 'stop', v: s.inst === 'MNQ' ? s.stop + ' pt' : '$' + s.stop }, { k: '$/point', v: '$' + s.pp }]; },
      qFn: s => `How many ${s.inst} can you hold?`,
      input: 'num',
      correct: s => s.c,
      tol: 0,
      fmt(s) { return s.c + ' ' + s.inst; },
      reveal(s) { return { lines: [`per contract risk = ${s.stop} × $${s.pp} = $${s.stop * s.pp}`, `$${s.risk} ÷ $${s.stop * s.pp} = ${(s.risk / (s.stop * s.pp)).toFixed(2)}`, `round down → ${s.c} contracts`], why: 'Always round down. Over-sizing the stop is what breaches drawdown.' }; }
    }
  },
  {
    id: 'disc',
    n: 7,
    name: 'Discipline',
    sub: 'Process over outcome',
    track: 'Survive & sustain',
    lesson: [
      {
        render(h) {
          h.innerHTML = `<h3 class="lh">We score the rep, not the result</h3>
            <div class="well" style="border-color:var(--down-dim)"><div style="display:flex;justify-content:space-between"><b>Trade A</b><span class="mono up">+$120</span></div><div style="font-size:13px;color:var(--mut);margin-top:6px">Broke the plan — tripled size on a hunch. It won. <b class="down">Discipline score: 0.</b></div></div>
            <div class="well" style="border-color:var(--up-dim)"><div style="display:flex;justify-content:space-between"><b>Trade B</b><span class="mono down">−$40</span></div><div style="font-size:13px;color:var(--mut);margin-top:6px">Followed the plan — right size, honored the stop. It lost. <b class="up">Discipline score: full.</b></div></div>
            <div style="font-size:13px;color:var(--faint);margin-top:12px">Over many reps, Trade B's habit is what survives. The drill rewards the disciplined choice — even when waiting is the answer.</div>`;
        }
      }
    ],
    drill: {
      scn: [
        { s: 'You just lost three in a row and no valid setup is on screen.', o: [{ l: 'Wait for a valid setup', v: 'ok' }, { l: 'Double size to win it back', v: 'x' }, { l: 'Force a trade to stay busy', v: 'x' }], w: 'Revenge sizing after losses blows accounts. No setup → no trade.' },
        { s: 'Your plan says 1 contract, but you feel certain about this one.', o: [{ l: 'Trade your planned size', v: 'ok' }, { l: 'Go 3× because you feel sure', v: 'x' }], w: 'Conviction is not edge. Size is set by the plan, not the feeling.' },
        { s: 'Price is chopping sideways with no clear setup.', o: [{ l: 'Stand aside and wait', v: 'ok' }, { l: 'Scalp the chop to pass time', v: 'x' }], w: 'Patience is the skill. Not-trading a no-edge tape is the winning move.' },
        { s: 'You hit your daily loss limit early in the session.', o: [{ l: 'Stop for the day', v: 'ok' }, { l: 'Keep going to make it back', v: 'x' }], w: 'The daily limit keeps you in the game. Hitting it ends the session.' },
        { s: 'A clean, planned setup appears exactly as you practiced.', o: [{ l: 'Take it at planned size', v: 'ok' }, { l: 'Skip it — you are nervous', v: 'x' }], w: 'When the rules say go, you go. Skipping valid setups is its own leak.' }
      ],
      gen() { const x = pick(this.scn); return { x, opts: shuffle(x.o) }; },
      view(s) { return ''; },
      facts(s) { return []; },
      qFn: s => s.x.s,
      input: 'choiceDyn',
      choicesOf: s => s.opts.map(o => ({ l: o.l, v: o.v })),
      correct: s => 'ok',
      fmt(s) { return s.x.o.find(o => o.v === 'ok').l; },
      reveal(s) { return { lines: [], why: s.x.w }; }
    }
  }
];

// Decorator functions for module additions

function makePrimer(vocab) {
  return {
    render(h) {
      h.innerHTML = `<h3 class="lh">First, the words</h3><p class="lead">A few terms you'll use in this module. Tap any card for a quick example.</p><div class="vlist">` +
        vocab.map((v, i) => `<button class="vcard" data-i="${i}"><div class="vt">${v.t}</div><div class="vd">${v.d}</div><div class="ve">${v.e}</div><div class="vhint">tap for an example</div></button>`).join('') + `</div>`;
      h.querySelectorAll('.vcard').forEach(c => {
        const e = c.querySelector('.ve'), hint = c.querySelector('.vhint');
        e.style.display = 'none';
        c.onclick = () => {
          const open = e.style.display === 'none';
          e.style.display = open ? 'block' : 'none';
          hint.textContent = open ? 'tap to hide' : 'tap for an example';
        };
      });
    }
  };
}

function makeWatchBeat(v) {
  return {
    render(h) {
      h.innerHTML = `<h3 class="lh">Watch: ${v.title}</h3><p class="lead">${v.why}</p>
      <div class="ytwrap"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${v.yt}" title="${v.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <div style="font-size:12px;color:var(--faint);margin-top:10px">${v.src} · opens with sound · the drill only tests what the lesson beats teach, so this is optional depth</div>`;
    }
  };
}

// 1. Vocab primers
MODULES.forEach(M => {
  if (VOCAB[M.id]) M.lesson.unshift(makePrimer(VOCAB[M.id]));
});

// 2. Extra supplemental interactive beats
MODULES.forEach(M => {
  if (EXTRA[M.id]) M.lesson.splice(1, 0, EXTRA[M.id]);
});

// 3. Candle anatomy beat
MODULES.find(m => m.id === 'read').lesson.splice(2, 0, {
  render(h) {
    let bull = true;
    const draw = () => {
      const col = bull ? CLR.up : CLR.down, o = bull ? 78 : 38, c = bull ? 38 : 78;
      h.innerHTML = `<h3 class="lh">Reading one candle</h3><p class="lead">Each candle is a little story: where price opened, traveled, and closed.</p>
      <div class="tgrow"><button class="tg ${bull ? 'on' : ''}" data-b="1">Bullish · closed higher</button><button class="tg ${bull ? '' : 'on'}" data-b="0">Bearish · closed lower</button></div>
      <div class="well"><svg width="100%" viewBox="0 0 320 116" style="display:block">
        <line x1="160" y1="14" x2="160" y2="102" stroke="${col}" stroke-width="2"/>
        <rect x="146" y="${Math.min(o, c)}" width="28" height="${Math.abs(o - c)}" fill="${col}" rx="2"/>
        <text x="185" y="20" fill="${CLR.mut}" font-size="10" font-family=${JSON.stringify(MF)}>high — top of the wick</text>
        <text x="185" y="${o + 4}" fill="${CLR.mut}" font-size="10" font-family=${JSON.stringify(MF)}>open</text>
        <text x="185" y="${c + 4}" fill="${CLR.mut}" font-size="10" font-family=${JSON.stringify(MF)}>close</text>
        <text x="185" y="106" fill="${CLR.mut}" font-size="10" font-family=${JSON.stringify(MF)}>low — bottom of the wick</text>
      </svg></div>
      <div style="font-size:13px;color:var(--faint);margin-top:12px">${bull ? 'Green body: buyers won this candle — it closed above where it opened.' : 'Red body: sellers won this candle — it closed below where it opened.'} The thin wick shows how far price traveled beyond the body.</div>`;
      h.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { bull = b.dataset.b === '1'; draw(); });
    };
    draw();
  }
});

// 4. Video watches
MODULES.forEach(M => {
  if (VIDEOS[M.id]) M.lesson.splice(1, 0, makeWatchBeat(VIDEOS[M.id]));
});
