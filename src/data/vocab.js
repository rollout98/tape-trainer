export const VOCAB = {
  mech: [
    { t: 'futures contract', d: "A way to bet on a price going up or down — you don't own the thing, you just trade the move.", e: "An MNQ contract tracks the Nasdaq stock index." },
    { t: 'long / short', d: "Long = you win if price goes up. Short = you win if it goes down.", e: "Long from 20,000; it rises to 20,010 → you're up." },
    { t: 'tick', d: "The smallest step a price can move — like one click of a dial.", e: "MNQ moves in 0.25 steps; one click is a quarter-point." },
    { t: 'tick value', d: "How many dollars a one-tick move is worth to you.", e: "On MNQ, each tick is worth $0.50." },
    { t: 'point', d: "A bigger unit, made of several ticks.", e: "4 ticks make 1 point on MNQ — worth $2." },
    { t: 'P&L', d: "Profit and loss — how much you're up or down right now.", e: "+$48 means you're ahead by forty-eight dollars." }
  ],
  dna: [
    { t: 'instrument', d: "The specific thing you trade — like NQ (the Nasdaq) or GC (gold).", e: "NQ and GC behave very differently." },
    { t: 'liquidity', d: "How easy it is to get in and out — lots of buyers and sellers means smooth.", e: "Markets get thin overnight, which is harder to trade." },
    { t: 'volatility', d: "How much and how fast a price swings around.", e: "High volatility means big, fast moves." },
    { t: 'reversal', d: "When price turns and heads the other way.", e: "Gold often reverses on news." }
  ],
  clock: [
    { t: 'session', d: "A chunk of the day, named by region — Asia, London, New York.", e: "The London session runs early-morning Central." },
    { t: 'cash open', d: "When the US stock market opens — 8:30 AM Central.", e: "NQ comes alive at the cash open." },
    { t: 'overnight', d: "Trading outside US hours, around the clock.", e: "Gold keeps moving overnight; NQ goes quiet." },
    { t: 'prime time', d: "The hours when a market moves best and is worth trading.", e: "Each instrument has its own prime window." }
  ],
  read: [
    { t: 'trend', d: "Price moving mostly one direction over time.", e: "Higher and higher = uptrend." },
    { t: 'range', d: "Price bouncing between a floor and a ceiling, going nowhere.", e: "Stuck between 20,000 and 20,050." },
    { t: 'support / resistance', d: "The floor and ceiling — prices where it tends to stop.", e: "Support is below, resistance is above." },
    { t: 'higher high / lower low', d: "Each new peak higher (uptrend), or each new dip lower (downtrend).", e: "Higher highs mean buyers are in control." },
    { t: 'chop', d: "Messy, directionless price — hard to trade.", e: "Choppy tape has no clean trend." }
  ],
  ev: [
    { t: 'win rate', d: "How often you win, as a percentage.", e: "40% means you win about 4 of every 10." },
    { t: 'R (risk unit)', d: "One unit of what you risked. Winning twice your risk is +2R.", e: "Risk $50, make $100 → +2R." },
    { t: 'expectancy (EV)', d: "What you earn on average per trade, across many trades.", e: "+0.2R = you net a fifth of your risk per trade, on average." },
    { t: 'variance', d: "The natural swing of results — wins and losses clump together.", e: "Even a real edge has losing streaks." }
  ],
  risk: [
    { t: 'risk per trade', d: "The dollars you're willing to lose if you're wrong.", e: "You decide $100 before you ever enter." },
    { t: 'stop (stop-loss)', d: "The price where you exit a loser to cap the damage.", e: "Out at a set point — no hoping." },
    { t: 'position size', d: "How many contracts you hold.", e: "Bigger size means bigger swings, up and down." },
    { t: 'drawdown', d: "How far your account is down from its highest point.", e: "Prop accounts fail if drawdown gets too deep." }
  ],
  disc: [
    { t: 'setup', d: "The specific pattern your rules say is worth trading.", e: "No setup on screen means no trade." },
    { t: 'edge', d: "A real reason your trades make money over time.", e: "Without an edge, it's just gambling." },
    { t: 'tilt', d: "Trading on emotion after a loss — chasing, revenge.", e: "Tilt is how accounts blow up." },
    { t: 'process', d: "Following your plan, win or lose — the thing we actually score.", e: "Good process beats a lucky win." }
  ]
};
