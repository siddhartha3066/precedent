# Precedent: beginner's guide to the dashboard

Precedent is a notebook for your team's decisions. Each entry says **what** was decided, **why**, **who** owns it and **when**. Next time someone suggests the same thing, the answer is already written down.

The app also teaches itself: click **Take a tour** in the top bar and it walks you through everything below with a moving spotlight.

---

## The screen at a glance

```
┌──────────┬───────────────────────────────────────────┬───────────┐
│ Sidebar  │  Top bar:  title · search · tour · new    │  Details  │
│ (library)├───────────────────────────────────────────┤  panel    │
│          │  Stat cards                               │ (opens    │
│ Quick    │  Timeline of decision cards, by month     │  on click)│
│ find ⌘K  │                                           │           │
└──────────┴───────────────────────────────────────────┴───────────┘
```

## 1. Sidebar (left)

| Part | What it is | How to use it |
| --- | --- | --- |
| **P logo** | App identity. It spins in when the page loads. | Nothing to do. |
| **All decisions** | Every decision, no filter. | Click to reset the list. |
| **Accepted** (green) | Decisions the team agreed on and follows. | Click to see only these. |
| **Rejected** (red) | Options the team looked at and said no to. This is the most valuable list: it stops people proposing the same idea again. | Click to see only these. |
| **Proposed** (orange) | Ideas still being discussed or piloted. | Click to see only these. |
| **Superseded** (grey) | Old decisions replaced by a newer one. Kept for history. | Click to see only these. |
| **Numbers on the right** | How many decisions have that status. | Read-only. |
| **The sliding highlight** | Shows which filter is active and glides between them. | Just click. |
| **Quick find ⌘K** | Opens the search palette (see section 7). | Click it or press ⌘K. |

## 2. Top bar

- **Title** (left): names the list you are looking at, such as "Rejected". It fades when you switch filters.
- **Search box**: type to narrow the timeline instantly. It checks titles, decisions, reasons and tags. It grows wider when you click into it. Shortcut: ⌘F.
- **Take a tour**: replays the guided tour at any time.
- **New decision** (blue): opens the form to record a decision. Shortcut: ⌘N.
- The bar gains a soft shadow once you scroll, so you know content is sliding underneath.

## 3. Stat cards

| Card | Meaning |
| --- | --- |
| **Conflicts caught** (blue) | How many times Precedent posted a warning comment on a Jira issue that looked like a past decision. This is the proof that the app saves time. |
| **Decisions on record** | Total number of entries. |
| **Rejected options remembered** | How many "no" decisions are stored. |

The numbers count up when the page loads or when they change.

## 4. The timeline

Decisions are grouped under month headings, newest first. The month heading stays at the top while you scroll through its decisions. The thin vertical line with coloured dots is the timeline.

### Reading one decision card

```
●  Do not adopt GraphQL for the public API            [Rejected]
   Keep the public API on REST with versioned endpoints.
   Marcus Lee   Aug 4, 2026   api
```

1. **Coloured dot**: the status colour (green, red, orange or grey).
2. **Title**: a short name for the decision.
3. **Status badge**: the same status in words.
4. **Summary line**: what was decided (two lines at most).
5. **Owner**: the person responsible for the decision.
6. **Date**: when it was recorded.
7. **Tags**: small labels such as `database` or `api` that help searching.

Interactions: hovering lifts the card slightly and a soft light follows your cursor. Clicking selects it, and a blue ring slides over from the previously selected card.

## 5. Details panel (right)

Appears when you click a card and slides shut when you click the × or the same card again.

- **Decision**: the full text of what was decided.
- **Why**: the reasoning. Writing this clearly is the most useful habit you can build.
- **Owner / Recorded**: who and when.
- **Linked work**: Jira issues connected to the decision.
- **Edit**: reopens the form with the data filled in.
- **Delete**: removes it after you confirm. This cannot be undone.

## 6. The New decision form

It slides down from the top edge like a Mac sheet.

| Field | What to write | Example |
| --- | --- | --- |
| **Title** (required) | A short, searchable name. | Use Postgres, not MongoDB |
| **What was decided** (required) | One or two plain sentences. | Orders and billing live in Postgres 16. |
| **Why** | The reasons and trade-offs. | We need multi-row transactions for billing. |
| **Status** | Accepted, Rejected, Proposed or Superseded. | Accepted |
| **Owner** | Who is accountable. Blank means you. | Priya Nair |
| **Tags** | Comma separated keywords. | database, architecture |

Press **⌘Return** to save without reaching for the mouse, or **Esc** to cancel. A small message at the top of the form tells you if something is missing.

## 7. Quick find (⌘K)

A floating search that looks through everything. Type a few words, move with ↑ and ↓, press Return to open the decision in the details panel. Esc closes it.

## 8. Toasts

Small messages in the bottom-right corner ("Decision recorded", "Changes saved", "Decision deleted"). They disappear on their own.

## 9. Keyboard shortcuts

| Keys | Action |
| --- | --- |
| ⌘K | Quick find |
| ⌘N | New decision |
| ⌘F | Focus the search box |
| Esc | Close the form, palette or tour |
| ← → | Go back or forward in the tour |

(On Windows and Linux use Ctrl instead of ⌘.)

---

## Where Precedent appears inside Jira

1. **Dashboard**: Jira top menu, then **Apps**, then **Precedent**. This is everything above.
2. **Issue side panel**: open any Jira issue and look for **Related decisions**. It lists past decisions that match the issue, with a bar showing how relevant each one is. **Record decision** saves a new decision linked to that issue.
3. **Automatic warning**: when someone creates an issue, or changes its title, and it matches an accepted or rejected decision, Precedent adds a comment with the decision and its reason. It only warns once per issue and decision.
4. **Rovo agent**: in Rovo chat, ask "Why did we choose Postgres?" or "Have we decided anything about GraphQL?" The agent searches your decisions and answers using only what is recorded. Say "record a decision" and it will save one for you.

## Good habits

- Record a decision the same day, while the reasons are fresh.
- Always fill in **Why**. A decision without a reason gets reopened.
- Record **rejected** options too. They save the most time.
- When a decision changes, add the new one and set the old one to **Superseded** rather than deleting it.

## Trying it without Jira

Run `npm run dev` inside `static/dashboard`. The app loads sample data kept in your browser, so you can click everything safely. Clear your browser storage to reset it.
