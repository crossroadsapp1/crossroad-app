import { getResults, calcScore, getWt } from "../scoring";
import { solveQuadratic } from "../utils/quadratic";

const MIN_PCT = -99;
const MAX_PCT = 300;

function getCriterionParts (option, criteria, critId) {
  let N = 0;
  let D = 0;

  for (const c of criteria) {
    if (c.id === critId) continue;
    const s = option.scores[c.id];
    if (s == null) continue;
    N += getWt(c) * s;
    D += getWt(c);
  }

  const s = option.scores[critId];
  return { N, D, r: s == null ? 0 : 1, s: s ?? 0 };
}

function getWinnerAtWeight (decision, critId, w) {
  const criteria = decision.criteria.map((c) =>
    c.id === critId ? { ...c, weight: w } : c,
  );
  let bestId = null;
  let bestScore = -Infinity;

  for (const option of decision.options) {
    const score = calcScore(option, criteria);
    if (score > bestScore) {
      bestScore = score;
      bestId = option.id;
    }
  }

  return bestId;
}

export function runDirect (decision) {
  const winner = getResults(decision).winner;

  const flips = decision.criteria.map((crit) => {
    const w0 = getWt(crit);
    const pw = getCriterionParts(winner, decision.criteria, crit.id);
    let best = null;

    for (const other of decision.options) {
      if (other.id === winner.id) continue;
      const po = getCriterionParts(other, decision.criteria, crit.id);

      const a = po.r * pw.r * (po.s - pw.s);
      const b =
        po.N * pw.r + po.r * po.s * pw.D - pw.N * po.r - pw.r * pw.s * po.D;
      const k = po.N * pw.D - pw.N * po.D;

      for (const w of solveQuadratic(a, b, k)) {
        if (!Number.isFinite(w) || w0 === 0) continue;
        const pct = (w / w0 - 1) * 100;
        if (pct < MIN_PCT || pct > MAX_PCT || Math.abs(pct) < 1e-9) continue;

        const beyond = w0 * (1 + (pct + Math.sign(pct) * 1e-6) / 100);
        const nextWinner = getWinnerAtWeight(decision, crit.id, beyond);
        if (nextWinner === winner.id) continue;

        if (
          !best ||
          Math.abs(pct) < Math.abs(best.exact) ||
          (Math.abs(pct) === Math.abs(best.exact) && pct > 0)
        ) {
          best = { exact: pct, newWinner: nextWinner };
        }
      }
    }

    return {
      criterion: crit.id,
      label: crit.label,
      weight: w0,
      flip: best
        ? { pct: Math.round(best.exact * 100) / 100, newWinner: best.newWinner }
        : null,
    };
  });

  return { winner: winner.id, flips };
}