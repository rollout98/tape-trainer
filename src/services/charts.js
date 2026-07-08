export const CLR = {
  up: '#3FB950',
  down: '#F0556B',
  gold: '#E8B24A',
  line: '#283039',
  tx: '#E6EBF2',
  faint: '#5C6675',
  mut: '#8B97A7',
  upDim: '#10351c',
  downDim: '#3a1620'
};

export const MF = "'JetBrains Mono',ui-monospace,monospace";

export function driftChart(entry, current, win, dec) {
  const col = win ? CLR.up : CLR.down;
  const x0 = 22, x1 = 298, yE = 58, amp = 36, up = current > entry, yC = up ? yE - amp : yE + amp, N = 9, pts = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), x = x0 + (x1 - x0) * t;
    let y = yE + (yC - yE) * t;
    if (i > 0 && i < N - 1) y += Math.random() * 12 - 6;
    pts.push([Math.round(x), Math.round(y)]);
  }
  pts[N - 1][1] = yC;
  const poly = pts.map(p => p.join(',')).join(' ');
  const cy = up ? yC - 7 : yC + 14;
  return `<svg width="100%" viewBox="0 0 320 116" style="display:block">
   <line x1="22" y1="${yE}" x2="298" y2="${yE}" stroke="${CLR.line}" stroke-dasharray="4 4"/>
   <text x="24" y="14" fill="${CLR.faint}" font-size="10" font-family=${JSON.stringify(MF)}>entry ${entry.toFixed(dec)}</text>
   <polyline points="${poly}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
   <circle cx="22" cy="${yE}" r="4" fill="${CLR.tx}"/>
   <circle cx="298" cy="${yC}" r="5" fill="${col}"/>
   <text x="296" y="${cy}" text-anchor="end" fill="${col}" font-size="10" font-family=${JSON.stringify(MF)}>now ${current.toFixed(dec)}</text>
  </svg>`;
}

export function shapeChart(kind) {
  const N = 26, pts = [];
  let v = .5;
  for (let i = 0; i < N; i++) {
    if (kind === 'Uptrend') v = .12 + (i / (N - 1)) * .72 + (Math.random() * .1 - .05);
    else if (kind === 'Downtrend') v = .84 - (i / (N - 1)) * .72 + (Math.random() * .1 - .05);
    else v = .5 + Math.sin(i * 0.9) * .26 + (Math.random() * .08 - .04);
    v = Math.max(.05, Math.min(.95, v));
    pts.push([22 + (276) * (i / (N - 1)), 104 - v * 92]);
  }
  const poly = pts.map(p => [Math.round(p[0]), Math.round(p[1])].join(',')).join(' ');
  return `<svg width="100%" viewBox="0 0 320 116" style="display:block"><polyline points="${poly}" fill="none" stroke="${CLR.gold}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

export function candleSvg(cs, upto) {
  const vis = cs.slice(0, upto + 1);
  if (!vis.length) return '';
  let lo = Infinity, hi = -Infinity;
  cs.forEach(c => {
    lo = Math.min(lo, c.l);
    hi = Math.max(hi, c.h);
  });
  const pad = (hi - lo) * .06;
  lo -= pad;
  hi += pad;
  const Y = v => 8 + (1 - (v - lo) / (hi - lo)) * 100, W = 300 / cs.length, bw = Math.max(3, W * .62);
  let out = '';
  vis.forEach((c, i) => {
    const x = 12 + i * W + W / 2, col = c.c >= c.o ? CLR.up : CLR.down;
    out += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${Y(c.h).toFixed(1)}" y2="${Y(c.l).toFixed(1)}" stroke="${col}" stroke-width="1"/>`;
    out += `<rect x="${(x - bw / 2).toFixed(1)}" y="${Y(Math.max(c.o, c.c)).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, (Y(Math.min(c.o, c.c)) - Y(Math.max(c.o, c.c)))).toFixed(1)}" fill="${col}" rx="1"/>`;
  });
  return `<svg width="100%" viewBox="0 0 320 116" style="display:block">${out}</svg>`;
}
