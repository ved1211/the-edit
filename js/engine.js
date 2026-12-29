// Pure calculation, no page code. Used by the website and by the test.
import { STYLES } from './data.js';
export const byId = Object.fromEntries(STYLES.map(s => [s.id, s]));
export const units = s => s.sold.reduce((a, b) => a + b, 0);
export const revenue = s => units(s) * s.price;
export const marginPct = s => (s.price - s.cost) / s.price;
export const soldShare = s => units(s) / s.made;

// cuts: a Set of style ids that leave the range.
export function run(cuts) {
  let n = 0, rev = 0, profit = 0;
  const after = {};
  for (const s of STYLES) {
    if (cuts.has(s.id)) continue;
    let u = units(s), lost = 0;
    for (const h of STYLES) if (h.holds && cuts.has(h.id) && h.holds.includes(s.id)) lost += h.loss;
    u *= 1 - lost;
    for (const c of STYLES) if (c.twin === s.id && cuts.has(c.id)) u += units(c) * c.sw;
    after[s.id] = u; n++; rev += u * s.price; profit += u * (s.price - s.cost);
  }
  return { n, rev, profit, margin: rev ? profit / rev : 0, perStyle: n ? rev / n : 0, after };
}
export const BASE = run(new Set());
export const slowest = k => new Set([...STYLES].sort((a, b) => revenue(a) - revenue(b)).slice(0, k).map(s => s.id));
