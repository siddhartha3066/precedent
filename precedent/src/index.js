import Resolver from '@forge/resolver';
import {
  listDecisions, createDecision, updateDecision, deleteDecision,
  bumpCounter, getCounter, hasFlag, setFlag,
} from './store';
import { rank } from './match';
import { getIssueText, getCurrentUserName, addWarningComment } from './jira';

const resolver = new Resolver();

// ---------- Dashboard + issue panel API ----------

resolver.define('list', async () => listDecisions());

resolver.define('stats', async () => {
  const all = await listDecisions();
  const count = (s) => all.filter((d) => d.status === s).length;
  return {
    total: all.length,
    accepted: count('accepted'),
    rejected: count('rejected'),
    proposed: count('proposed'),
    superseded: count('superseded'),
    warningsRaised: await getCounter('warnings'),
  };
});

resolver.define('create', async ({ payload }) => {
  const author = await getCurrentUserName();
  return createDecision(payload, author);
});

resolver.define('update', async ({ payload }) => updateDecision(payload.id, payload));

resolver.define('remove', async ({ payload }) => deleteDecision(payload.id));

resolver.define('search', async ({ payload }) => rank(payload.query || '', await listDecisions(), { min: 0.1, limit: 10 }));

resolver.define('related', async ({ payload, context }) => {
  const key = payload?.issueKey || context?.extension?.issue?.key;
  let text = payload?.text || '';
  let summary = '';
  if (key) ({ text, summary } = await getIssueText(key));
  return { issueKey: key || null, summary, matches: rank(text, await listDecisions()) };
});

export const handler = resolver.getDefinitions();

// ---------- Trigger: warn on conflicting issues ----------

export async function onIssue(event) {
  try {
    const key = event.issue?.key;
    if (!key) return;
    const summaryChanged = (event.changelog?.items || []).some((i) => i.field === 'summary');
    if (event.eventType?.includes('updated') && !summaryChanged) return;

    const { text } = await getIssueText(key, { asApp: true });
    const all = await listDecisions();
    const matches = rank(text, all.filter((d) => d.status === 'rejected' || d.status === 'accepted'), { min: 0.35, limit: 3 });

    const fresh = [];
    for (const m of matches) {
      const flag = `${key}:${m.id}`;
      if (!(await hasFlag(flag))) {
        fresh.push(m);
        await setFlag(flag);
      }
    }
    if (!fresh.length) return;
    await addWarningComment(key, fresh);
    await bumpCounter('warnings');
  } catch (err) {
    console.error('Precedent trigger failed', err);
  }
}

// ---------- Rovo actions ----------

export async function searchDecisions(payload) {
  const query = payload?.query ?? payload?.inputs?.query ?? '';
  const found = rank(query, await listDecisions(), { min: 0.1, limit: 5 });
  if (!found.length) return { found: 0, message: 'No recorded decisions match that topic.' };
  return {
    found: found.length,
    decisions: found.map(({ title, status, decision, rationale, owner, createdAt }) => ({
      title, status, decision, rationale, owner, date: createdAt.slice(0, 10),
    })),
  };
}

export async function recordDecision(payload) {
  const input = payload?.inputs ?? payload ?? {};
  const record = await createDecision(input, 'Rovo');
  return { saved: true, id: record.id, title: record.title };
}
