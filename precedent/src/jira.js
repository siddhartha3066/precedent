import api, { route } from '@forge/api';

// Flattens Atlassian Document Format into plain text.
export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.type === 'text') return node.text || '';
  return (node.content || []).map(adfToText).join(node.type === 'paragraph' ? ' ' : '');
}

export async function getIssueText(issueKey, { asApp = false } = {}) {
  const client = asApp ? api.asApp() : api.asUser();
  const res = await client.requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description`);
  if (!res.ok) throw new Error(`Could not read ${issueKey} (${res.status}).`);
  const { fields } = await res.json();
  return { summary: fields.summary || '', text: `${fields.summary || ''} ${adfToText(fields.description)}` };
}

export async function getCurrentUserName() {
  try {
    const res = await api.asUser().requestJira(route`/rest/api/3/myself`);
    return (await res.json()).displayName || '';
  } catch {
    return '';
  }
}

export async function addWarningComment(issueKey, matches) {
  const lines = matches.map((m) => ({
    type: 'listItem',
    content: [{
      type: 'paragraph',
      content: [
        { type: 'text', text: `${m.title}`, marks: [{ type: 'strong' }] },
        { type: 'text', text: ` (${m.status}): ${m.rationale.slice(0, 220)}` },
      ],
    }],
  }));
  const body = {
    type: 'doc',
    version: 1,
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'Precedent: this looks related to a past decision.', marks: [{ type: 'strong' }] }] },
      { type: 'bulletList', content: lines },
    ],
  };
  await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  });
}
