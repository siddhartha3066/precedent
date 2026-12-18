// Lightweight relevance scoring. Swap for embeddings later; the interface stays the same.
const STOP = new Set(
  'a an the and or but of to in on for with by from at as is are was were be been it this that these those we our you your i should could would can will not no yes do does did use using into over under about'.split(' ')
);

export function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/s$/, ''))
    .filter((t) => t.length > 2 && !STOP.has(t));
}

export function scoreDecision(queryTokens, d) {
  if (!queryTokens.length) return 0;
  const title = new Set(tokenize(d.title));
  const body = new Set(tokenize(`${d.decision} ${d.rationale} ${(d.tags || []).join(' ')}`));
  let hits = 0;
  for (const t of new Set(queryTokens)) {
    if (title.has(t)) hits += 2;
    else if (body.has(t)) hits += 1;
  }
  return hits / (new Set(queryTokens).size * 2);
}

export function rank(text, decisions, { min = 0.15, limit = 5 } = {}) {
  const q = tokenize(text);
  return decisions
    .map((d) => ({ ...d, score: Number(scoreDecision(q, d).toFixed(3)) }))
    .filter((d) => d.score >= min)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
