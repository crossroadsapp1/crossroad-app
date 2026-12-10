import { getResults } from "../scoring";

const STEP = 0.01;
const MIN_PCT = -99;
const MAX_PCT = 300;

export function runBruteForce (decision, keepTrace = false) {
  const base = getResults(decision);
  const winnerId = base.winner.id;
  const flips = [];
  const trace = keepTrace ? [] : null;

  for (const crit of decision.criteria) {
    let found = null;
    const w0 = crit.weight;

    for (let i = 1; MIN_PCT <= -i * STEP || i * STEP <= MAX_PCT; i++) {
      for (const pct of [i * STEP, -i * STEP]) {
        if (pct < MIN_PCT || pct > MAX_PCT) continue;
        const newW = w0 * (1 + pct / 100);
        const tweaked = {
          ...decision,
          criteria: decision.criteria.map((c) =>
            c.id === crit.id ? { ...c, weight: newW } : { ...c },
          ),
        };
        const res = getResults(tweaked);

        if (trace && i % 4 === 0) {
          trace.push({
            criterion: crit.id,
            pct,
            weight: newW,
            scores: res.ranked.map((o) => ({ id: o.id, total: o.total })),
            winner: res.winner.id,
          });
        }

        if (res.winner.id !== winnerId && found == null) {
          found = {
            pct: Math.round(pct * 100) / 100,
            newWinner: res.winner.id,
          };
        }
      }
      if (found) break;
    }

    flips.push({
      criterion: crit.id,
      label: crit.label,
      weight: w0,
      flip: found,
    });
  }

  return {
    result: { winner: winnerId, flips },
    trace,
  };
}