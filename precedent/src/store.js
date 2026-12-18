import { kvs, WhereConditions } from '@forge/kvs';

const PREFIX = 'decision:';
const STATUSES = ['accepted', 'rejected', 'proposed', 'superseded'];

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function clean(input = {}) {
  const status = STATUSES.includes(input.status) ? input.status : 'accepted';
  return {
    title: String(input.title || '').trim().slice(0, 140),
    decision: String(input.decision || '').trim().slice(0, 2000),
    rationale: String(input.rationale || '').trim().slice(0, 4000),
    status,
    owner: String(input.owner || '').trim().slice(0, 80),
    tags: (input.tags || []).map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 8),
    links: (input.links || []).slice(0, 10),
  };
}

export async function listDecisions() {
  const out = [];
  let cursor;
  do {
    let q = kvs.query().where('key', WhereConditions.beginsWith(PREFIX)).limit(100);
    if (cursor) q = q.cursor(cursor);
    const page = await q.getMany();
    out.push(...page.results.map((r) => r.value));
    cursor = page.nextCursor;
  } while (cursor);
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createDecision(input, author = '') {
  const data = clean(input);
  if (!data.title || !data.decision) throw new Error('A decision needs a title and what was decided.');
  const now = new Date().toISOString();
  const record = { id: newId(), ...data, owner: data.owner || author, createdAt: now, updatedAt: now };
  await kvs.set(PREFIX + record.id, record);
  return record;
}

export async function updateDecision(id, input) {
  const current = await kvs.get(PREFIX + id);
  if (!current) throw new Error('That decision no longer exists.');
  const record = { ...current, ...clean({ ...current, ...input }), updatedAt: new Date().toISOString() };
  await kvs.set(PREFIX + id, record);
  return record;
}

export async function deleteDecision(id) {
  await kvs.delete(PREFIX + id);
  return { id };
}

export async function bumpCounter(name) {
  const key = `counter:${name}`;
  const n = ((await kvs.get(key)) || 0) + 1;
  await kvs.set(key, n);
  return n;
}

export const getCounter = async (name) => (await kvs.get(`counter:${name}`)) || 0;
export const hasFlag = async (key) => Boolean(await kvs.get(`flag:${key}`));
export const setFlag = (key) => kvs.set(`flag:${key}`, true);
