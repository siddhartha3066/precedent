// In-browser stand-in for the Forge resolver so `npm run dev` works without Jira.
const KEY = 'precedent-mock-v1';
const day = (n) => new Date(Date.now() - n * 864e5).toISOString();

const seed = [
  { id: 'a1', title: 'Use Postgres, not MongoDB', status: 'accepted', owner: 'Priya Nair', tags: ['database', 'architecture'],
    decision: 'Orders and billing live in Postgres 16.',
    rationale: 'We need multi-row transactions for billing, and the team already runs Postgres in production. Mongo transactions added operational risk for no gain.',
    links: [{ label: 'PLAT-214' }], createdAt: day(120), updatedAt: day(120) },
  { id: 'a2', title: 'Do not adopt GraphQL for the public API', status: 'rejected', owner: 'Marcus Lee', tags: ['api'],
    decision: 'Keep the public API on REST with versioned endpoints.',
    rationale: 'Partners rely on cacheable REST responses. A GraphQL gateway would need new rate limiting and auth work we cannot staff this year.',
    links: [{ label: 'PLAT-301' }], createdAt: day(74), updatedAt: day(74) },
  { id: 'a3', title: 'Feature flags through LaunchDarkly', status: 'accepted', owner: 'Dana Whitfield', tags: ['release'],
    decision: 'All user-facing changes ship behind a flag.',
    rationale: 'Gradual rollouts cut incident rates, and flags give support a kill switch without a deploy.',
    links: [], createdAt: day(51), updatedAt: day(51) },
  { id: 'a4', title: 'Replace Jest with Vitest', status: 'proposed', owner: 'Sam Okoye', tags: ['testing'],
    decision: 'Pilot Vitest on the web package for one quarter.',
    rationale: 'Test runs take 9 minutes on CI. Vitest benchmarks suggest a 3x speedup, but plugin support needs checking.',
    links: [{ label: 'WEB-88' }], createdAt: day(19), updatedAt: day(19) },
  { id: 'a5', title: 'Moving from REST polling to webhooks for sync', status: 'superseded', owner: 'Priya Nair', tags: ['api', 'integrations'],
    decision: 'Replaced 5-minute polling with signed webhooks.',
    rationale: 'Polling cost 40% of our API quota. Webhooks cut latency to seconds and removed the quota pressure.',
    links: [], createdAt: day(9), updatedAt: day(9) },
  { id: 'a6', title: 'No new microservices before Q3', status: 'rejected', owner: 'Marcus Lee', tags: ['architecture'],
    decision: 'New capabilities go into the existing monolith modules.',
    rationale: 'Our on-call load is already high. Splitting services now would multiply deploy pipelines and alerts.',
    links: [], createdAt: day(3), updatedAt: day(3) },
];

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || seed; } catch { return seed; } };
const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } };
const wait = (ms = 220) => new Promise((r) => setTimeout(r, ms));

const tokens = (s = '') => s.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2);
const score = (q, d) => {
  const qt = new Set(tokens(q));
  if (!qt.size) return 0;
  const hay = new Set(tokens(`${d.title} ${d.decision} ${d.rationale} ${d.tags.join(' ')}`));
  let hits = 0; qt.forEach((t) => hay.has(t) && hits++);
  return hits / qt.size;
};

export async function invoke(fn, p = {}) {
  await wait();
  let all = load();
  switch (fn) {
    case 'list': return all;
    case 'stats': {
      const c = (s) => all.filter((d) => d.status === s).length;
      return { total: all.length, accepted: c('accepted'), rejected: c('rejected'), proposed: c('proposed'), superseded: c('superseded'), warningsRaised: 7 };
    }
    case 'create': {
      const now = new Date().toISOString();
      const rec = { id: Math.random().toString(36).slice(2, 8), owner: 'You', links: [], tags: [], ...p, createdAt: now, updatedAt: now };
      all = [rec, ...all]; save(all); return rec;
    }
    case 'update': all = all.map((d) => (d.id === p.id ? { ...d, ...p, updatedAt: new Date().toISOString() } : d)); save(all); return all.find((d) => d.id === p.id);
    case 'remove': all = all.filter((d) => d.id !== p.id); save(all); return { id: p.id };
    case 'search': return all.map((d) => ({ ...d, score: score(p.query, d) })).filter((d) => d.score > 0).sort((a, b) => b.score - a.score);
    case 'related': {
      const text = p.text || 'Evaluate GraphQL gateway and Mongo for the new orders API';
      return { issueKey: 'DEMO-42', summary: text, matches: all.map((d) => ({ ...d, score: score(text, d) })).filter((d) => d.score > 0.12).sort((a, b) => b.score - a.score).slice(0, 4) };
    }
    default: throw new Error(`Unknown function ${fn}`);
  }
}

export const mockContext = { extension: { type: 'jira:globalPage' } };
