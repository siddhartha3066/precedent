# Precedent: decision memory for Jira teams

Built for Atlassian Codegeist 2026 on Forge. Precedent records the decisions your team makes, shows them on related Jira issues, warns when new work conflicts with them, and answers "why did we choose X?" through a Rovo agent.

New to the app? Read `GUIDE.md` for a plain-language walkthrough of every part of the dashboard. The app also has a built-in animated tour (top bar, **Take a tour**).

## What's inside

| Path | Purpose |
| --- | --- |
| `manifest.yml` | Forge modules: global page (dashboard), issue panel, issue trigger, Rovo agent and actions |
| `src/index.js` | Backend resolvers (`list`, `create`, `update`, `remove`, `search`, `related`, `stats`), conflict trigger, Rovo action handlers |
| `src/store.js` | Storage layer on Forge KVS |
| `src/match.js` | Relevance scoring (keyword based; swap for embeddings later) |
| `src/jira.js` | Jira REST helpers and the warning comment |
| `prompts/agent.txt` | Rovo agent instructions |
| `static/dashboard/` | React + Vite + Framer Motion UI (dashboard and issue panel share one bundle) |
| `static/dashboard/src/Tour.jsx` | Animated step-by-step guided tour |
| `GUIDE.md` | Beginner guide to every part of the dashboard |

## Preview the UI in your browser (no Jira needed)

```bash
cd static/dashboard
npm install
npm run dev
```

Open the printed URL. Sample data is stored in localStorage via `src/mock.js`.
Shortcuts: `⌘K` quick find, `⌘N` new decision, `⌘F` search, `Esc` closes sheets.

## Deploy to Jira

```bash
npm install -g @forge/cli
forge login
npm install                 # backend deps
npm run ui:install          # frontend deps
npm run ui:build            # builds static/dashboard/dist
forge register              # adds your app id to manifest.yml
forge deploy
forge install               # choose Jira and your site
```

Then open Jira, go to Apps, and choose Precedent. Open any issue to see the Related decisions panel.
For judges, create the installation link with `forge install --upgrade` and follow "Start sharing your app" in the Forge docs.

## How the pieces map to Codegeist bonus tracks

- Best Agents: `rovo:agent` plus `search-decisions` and `record-decision` actions.
- Best Marketplace app: submit through the Marketplace listing flow.
- Teamwork Graph and MCP: not wired yet. Check the Forge docs for current module names, then add them after the core works. Search is isolated in `src/match.js`, so graph reads can feed `rank()` directly.

## Verify before you ship

I wrote this without network access, so nothing has been installed, linted, or deployed. Run `forge lint` first and check:

1. Rovo module fields in `manifest.yml` against the current Forge docs (input and `actionVerb` schema change between releases).
2. `@forge/kvs` query API and package versions.
3. Jira scopes: remove any you do not need before Marketplace review.
