import { CLR, MF, shapeChart } from '../services/charts.js';
import { money, sessionStatus, fmtHr, statClr } from '../services/storage.js';

export const EXTRA = {
  mech: {
    render(h) {
      let side = 'long', dir = 'up';
      const draw = () => {
        const win = (side === 'long') === (dir === 'up');
        h.innerHTML = `<h3 class="lh">You can win both ways</h3><p class="lead">Pick a side, then pick what price does. This is the part that feels strange at first.</p>
        <div class="tgrow"><button class="tg ${side === 'long' ? 'on' : ''}" data-s="long">Long · betting up</button><button class="tg ${side === 'short' ? 'on' : ''}" data-s="short">Short · betting down</button></div>
        <div class="tgrow"><button class="tg ${dir === 'up' ? 'on' : ''}" data-d="up">Price rises ↑</button><button class="tg ${dir === 'down' ? 'on' : ''}" data-d="down">Price falls ↓</button></div>
        <div class="well" style="text-align:center"><div class="pnlbig ${win ? 'up' : 'down'}">${win ? 'You win' : 'You lose'}</div>
         <div style="font-size:13px;color:var(--mut);margin-top:6px">${side === 'long' ? 'Long profits when price rises' : 'Short profits when price falls'} — and price went ${dir === 'up' ? 'up' : 'down'}.</div></div>
        <div style="font-size:13px;color:var(--faint);margin-top:12px">Short means you sell first and buy back later, hoping to buy back cheaper. Futures make both directions equally easy — down moves are as tradeable as up moves.</div>`;
        h.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { side = b.dataset.s; draw(); });
        h.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dir = b.dataset.d; draw(); });
      };
      draw();
    }
  },
  dna: {
    render(h) {
      const items = [
        { hl: 'Big-tech earnings crush estimates', a: 'NQ', w: 'Tech earnings drive the Nasdaq index straight away.' },
        { hl: 'Conflict escalates overseas', a: 'GC', w: 'Fear buys gold — the classic safe haven.' },
        { hl: 'US dollar drops sharply', a: 'GC', w: 'Gold is priced in dollars, so a weaker dollar lifts gold.' },
        { hl: 'AI chip demand sparks a stock rally', a: 'NQ', w: 'AI and chip names are the Nasdaq heavyweights.' }
      ];
      h.innerHTML = `<h3 class="lh">Same news, different animal</h3><p class="lead">Tap a headline to see which market jumps — and why.</p><div class="vlist">` +
        items.map((it, i) => `<button class="vcard" data-i="${i}"><div class="vd">“${it.hl}”</div><div class="ve"><b class="gold">${it.a === 'NQ' ? 'NQ · Nasdaq' : 'GC · gold'} reacts</b> — ${it.w}</div><div class="vhint">tap to reveal</div></button>`).join('') + `</div>`;
      h.querySelectorAll('.vcard').forEach(c => {
        const e = c.querySelector('.ve'), v = c.querySelector('.vhint');
        e.style.display = 'none';
        c.onclick = () => {
          const o = e.style.display === 'none';
          e.style.display = o ? 'block' : 'none';
          v.textContent = o ? 'tap to hide' : 'tap to reveal';
        };
      });
    }
  },
  clock: {
    render(h) {
      let t = 'open';
      const st = {
        open: { lbl: '8:30 AM CT · NY open', liq: 90, rng: 85, note: 'Deep and busy — orders fill cleanly and moves mean something.' },
        dead: { lbl: '2:00 AM CT · overnight NQ', liq: 22, rng: 28, note: 'Thin — few traders, jumpy prints, easy to get whipped around.' }
      };
      const bar = (lbl, v) => `<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--mut)"><span>${lbl}</span><span class="mono">${v}%</span></div><div class="track" style="margin-top:4px"><div class="fill" style="width:${v}%"></div></div></div>`;
      const draw = () => {
        const c = st[t];
        h.innerHTML = `<h3 class="lh">Why timing matters</h3><p class="lead">The same market is a different market at a different hour.</p>
        <div class="tgrow"><button class="tg ${t === 'open' ? 'on' : ''}" data-t="open">NY open</button><button class="tg ${t === 'dead' ? 'on' : ''}" data-t="dead">Overnight</button></div>
        <div class="well"><div style="font-size:13px;color:var(--tx)">${c.lbl}</div>${bar('traders active (liquidity)', c.liq)}${bar('quality of movement', c.rng)}
        <div style="font-size:13px;color:var(--mut);margin-top:12px">${c.note}</div></div>
        <div style="font-size:13px;color:var(--faint);margin-top:12px">Beginners lose money at bad hours before they ever make a bad call. Trading the right window is half the job.</div>`;
        h.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { t = b.dataset.t; draw(); });
      };
      draw();
    }
  },
  read: {
    render(h) {
      const N = 26, pts = [];
      for (let i = 0; i < N; i++) {
        const v = Math.max(.12, Math.min(.88, .5 + Math.sin(i * 0.9) * .3 + (Math.random() * .06 - .03)));
        pts.push([22 + 276 * (i / (N - 1)), 104 - v * 88]);
      }
      const poly = pts.map(p => [Math.round(p[0]), Math.round(p[1])].join(',')).join(' ');
      const svg = `<svg width="100%" viewBox="0 0 320 116" style="display:block">
        <line x1="22" x2="298" y1="20" y2="20" stroke="${CLR.down}" stroke-dasharray="5 4"/><text x="24" y="14" fill="${CLR.down}" font-size="10" font-family=${JSON.stringify(MF)}>A · ceiling</text>
        <line x1="22" x2="298" y1="102" y2="102" stroke="${CLR.up}" stroke-dasharray="5 4"/><text x="24" y="98" fill="${CLR.up}" font-size="10" font-family=${JSON.stringify(MF)}>B · floor</text>
        <polyline points="${poly}" fill="none" stroke="${CLR.gold}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
      h.innerHTML = `<h3 class="lh">Floors and ceilings</h3><p class="lead">Price keeps bouncing between two levels. One is support, one is resistance.</p>
        <div class="well">${svg}</div>
        <div style="font-size:14px;margin:14px 0 10px">Which line is <b>support</b>?</div>
        <div class="choices"><button class="choice" data-v="A">A — the ceiling on top</button><button class="choice" data-v="B">B — the floor underneath</button></div>
        <div id="srfb" style="display:none;font-size:13px;color:var(--mut);margin-top:12px">Support is the <b class="up">floor</b> — buyers keep stepping in there. Resistance is the <b class="down">ceiling</b> — sellers keep capping it. Zones, not exact prices: price respects areas, not lines.</div>`;
      h.querySelectorAll('.choice').forEach(b => b.onclick = () => {
        h.querySelectorAll('.choice').forEach(x => {
          x.disabled = true;
          if (x.dataset.v === 'B') x.classList.add('right');
          else if (x === b && b.dataset.v !== 'B') x.classList.add('wrong');
          else if (x !== b) x.classList.add('dim');
        });
        h.querySelector('#srfb').style.display = 'block';
      });
    }
  },
  ev: {
    render(h) {
      let r = 0;
      const steps = [
        'A casino wins about 51 of every 100 roulette bets. A tiny edge — barely better than a coin flip.',
        'It never worries about one spin. It runs millions of spins, and that tiny edge becomes near-certain profit.',
        'Trading with positive EV is being the casino: a small edge, many reps, and bets sized so no losing streak can knock you out of the game.'
      ];
      const draw = () => {
        let html = `<h3 class="lh">Think like the casino</h3><p class="lead">The house doesn't gamble. Neither do good traders.</p>`;
        for (let i = 0; i <= r && i < 3; i++) html += `<div class="well" style="margin-top:8px"><span class="gold mono">${i + 1}.</span> ${steps[i]}</div>`;
        if (r < 2) html += `<button class="btn ghost" id="nx" style="margin-top:10px">Show next step</button>`;
        else html += `<div class="well" style="margin-top:8px;border-color:var(--gold-dim);color:var(--gold)">Gamblers bet on outcomes. Traders own the edge.</div>`;
        h.innerHTML = html;
        const b = h.querySelector('#nx');
        if (b) b.onclick = () => { r++; draw(); };
      };
      draw();
    }
  },
  risk: {
    render(h) {
      let r = 1;
      const draw = () => {
        const rows = [1, 5, 10].map(x => {
          const bal = 100 * Math.pow(1 - x / 100, 10), rec = (100 / bal - 1) * 100;
          return { x, bal, rec };
        });
        h.innerHTML = `<h3 class="lh">The recovery trap</h3><p class="lead">Ten losses in a row happens to everyone. What it costs depends on your size.</p>
        <div class="tgrow">${[1, 5, 10].map(x => `<button class="tg ${r === x ? 'on' : ''}" data-r="${x}">risk ${x}%</button>`).join('')}</div>
        <div class="well"><div style="display:flex;gap:14px;align-items:flex-end">${rows.map(w => `<div style="flex:1;text-align:center"><div style="height:110px;display:flex;align-items:flex-end;justify-content:center"><div style="width:46px;height:${Math.round(w.bal * 1.1)}px;background:${w.x === r ? CLR.gold : '#3a4654'};border-radius:6px 6px 0 0"></div></div><div class="mono" style="font-size:14px;margin-top:6px;color:${w.x === r ? 'var(--gold)' : 'var(--mut)'}">${w.bal.toFixed(0)}%</div><div style="font-size:11px;color:var(--faint)">${w.x}%/trade</div></div>`).join('')}</div>
        <div style="font-size:13px;color:var(--mut);margin-top:12px">Risking <b class="gold">${r}%</b> per trade: after 10 straight losses you keep <b class="mono" style="color:var(--tx)">${rows.find(w => w.x === r).bal.toFixed(1)}%</b> of the account — and need <b class="mono ${r === 10 ? 'down' : ''}" style="color:${r === 10 ? '' : 'var(--tx)'}">+${rows.find(w => w.x === r).rec.toFixed(0)}%</b> just to get back to even.</div></div>
        <div style="font-size:13px;color:var(--faint);margin-top:12px">Losses compound against you: lose half, and you need to double just to break even. Small risk per trade is what keeps a losing streak survivable.</div>`;
        h.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { r = +b.dataset.r; draw(); });
      };
      draw();
    }
  },
  disc: {
    render(h) {
      const signs = [
        { t: '“I need to make it back”', d: 'Chasing a loss with a bigger, faster trade.', e: 'Countermeasure: a hard daily loss limit — hit it, done for the day.' },
        { t: '“It owes me”', d: 'Re-entering the same trade again and again because it “should” work.', e: 'Countermeasure: two strikes on an idea, then walk away from it.' },
        { t: '“Just this once”', d: 'Breaking your size or stop rule because this one feels certain.', e: 'Countermeasure: rules written before the session, sized before entry.' },
        { t: '“I can’t miss this”', d: 'Jumping in late because the move is running without you.', e: 'Countermeasure: missed money is not lost money. There is always another setup.' }
      ];
      h.innerHTML = `<h3 class="lh">Spot tilt before it costs you</h3><p class="lead">Tilt has a voice. Learn its lines — tap each one for the counter.</p><div class="vlist">` +
        signs.map((s, i) => `<button class="vcard" data-i="${i}"><div class="vt">${s.t}</div><div class="vd">${s.d}</div><div class="ve">${s.e}</div><div class="vhint">tap for the counter</div></button>`).join('') + `</div>`;
      h.querySelectorAll('.vcard').forEach(c => {
        const e = c.querySelector('.ve'), v = c.querySelector('.vhint');
        e.style.display = 'none';
        c.onclick = () => {
          const o = e.style.display === 'none';
          e.style.display = o ? 'block' : 'none';
          v.textContent = o ? 'tap to hide' : 'tap for the counter';
        };
      });
    }
  }
};
