import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { api, getContext, inForge } from './api.js';
import {
  Sidebar, Stats, DecisionRow, Inspector, Sheet, Palette, Toasts, LABEL, fmtMonth,
} from './components.jsx';
import PanelView from './PanelView.jsx';
import Tour from './Tour.jsx';
import { Hero, EmptyArt, Confetti } from './Art.jsx';

export default function App() {
  const [ctx, setCtx] = useState(null);
  useEffect(() => { getContext().then(setCtx).catch(() => setCtx({ extension: { type: 'jira:globalPage' } })); }, []);
  if (!ctx) return null;
  if (ctx.extension?.type === 'jira:issuePanel') return <PanelView issueKey={ctx.extension.issue?.key} />;
  return <Dashboard />;
}

function Dashboard() {
  const [decisions, setDecisions] = useState(null);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [sheet, setSheet] = useState(null); // null | {} | decision
  const [palette, setPalette] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [error, setError] = useState('');
  const [tour, setTour] = useState(false);
  const [burst, setBurst] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const firstLoad = useRef(true);
  const searchRef = useRef(null);

  const toast = useCallback((text) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2400);
  }, []);

  const load = useCallback(async () => {
    try {
      const [d, s] = await Promise.all([api.list(), api.stats()]);
      setDecisions(d); setStats(s); setError('');
    } catch (e) {
      setError(e.message || 'Could not load decisions. Refresh to try again.');
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (decisions) { const t = setTimeout(() => { firstLoad.current = false; }, 1200); return () => clearTimeout(t); } }, [decisions]);

  // Mac shortcuts: ⌘K quick find, ⌘N new decision, ⌘F focus search, Esc closes
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); }
      else if (mod && e.key.toLowerCase() === 'n') { e.preventDefault(); setSheet({}); }
      else if (mod && e.key.toLowerCase() === 'f') { e.preventDefault(); searchRef.current?.focus(); }
      else if (e.key === 'Escape') { setPalette(false); setSheet(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Show the tour once for new users
  useEffect(() => {
    if (!decisions) return undefined;
    let done = false;
    try { done = localStorage.getItem('precedent-tour-done') === '1'; } catch { /* storage blocked */ }
    if (done) return undefined;
    const t = setTimeout(() => setTour(true), 1500);
    return () => clearTimeout(t);
  }, [decisions === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const finishTour = () => {
    try { localStorage.setItem('precedent-tour-done', '1'); } catch { /* ignore */ }
    setTour(false); setSelectedId(null);
  };
  const tourActions = {
    select: () => { setFilter('all'); setQuery(''); if (decisions?.[0]) setSelectedId(decisions[0].id); },
  };

  const counts = useMemo(() => {
    const c = { all: decisions?.length || 0 };
    (decisions || []).forEach((d) => { c[d.status] = (c[d.status] || 0) + 1; });
    return c;
  }, [decisions]);

  const visible = useMemo(() => {
    const t = query.toLowerCase().split(/\s+/).filter(Boolean);
    return (decisions || []).filter((d) =>
      (filter === 'all' || d.status === filter) &&
      t.every((w) => `${d.title} ${d.decision} ${d.rationale} ${(d.tags || []).join(' ')}`.toLowerCase().includes(w)));
  }, [decisions, filter, query]);

  const groups = useMemo(() => {
    const out = [];
    visible.forEach((d) => {
      const m = fmtMonth(d.createdAt);
      const last = out[out.length - 1];
      if (last && last.month === m) last.items.push(d); else out.push({ month: m, items: [d] });
    });
    return out;
  }, [visible]);

  const selected = decisions?.find((d) => d.id === selectedId) || null;

  const save = async (form) => {
    if (form.id) { await api.update(form); toast('Changes saved'); }
    else { const rec = await api.create(form); setSelectedId(rec.id); setBurst((b) => b + 1); toast('Decision recorded'); }
    setSheet(null); load();
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete “${d.title}”? This can't be undone.`)) return;
    setSelectedId(null);
    await api.remove(d.id); toast('Decision deleted'); load();
  };

  let rowIndex = 0;
  return (
    <div className="app">
      <Sidebar filter={filter} setFilter={setFilter} counts={counts} onPalette={() => setPalette(true)} />

      <main className="main">
        <motion.header className={`toolbar glass ${scrolled ? 'scrolled' : ''}`}
          initial={{ y: -28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 30, delay: 0.08 }}>
          <div className="title-wrap">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h1 key={filter} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.16 }}>
                {LABEL[filter]}
              </motion.h1>
            </AnimatePresence>
          </div>
          <label className="search" data-tour="search">
            <span aria-hidden>⌕</span>
            <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search decisions" />
          </label>
          <motion.button className="btn" data-tour="help" whileHover={{ y: -1 }} whileTap={{ scale: 0.95 }} onClick={() => setTour(true)}>Take a tour</motion.button>
          <motion.button className="btn primary" data-tour="new" whileHover={{ y: -1 }} whileTap={{ scale: 0.95 }} onClick={() => setSheet({})}>New decision</motion.button>
        </motion.header>

        <div className="scroll" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}>
          {!inForge && <p className="meta" style={{ marginBottom: 12 }}>Preview mode: showing sample data stored in your browser.</p>}
          <Hero onNew={() => setSheet({})} onTour={() => setTour(true)} />
          <Stats stats={stats} />
          {error && <p className="error">{error} <button className="btn" onClick={load}>Retry</button></p>}
          {!decisions && !error && [0, 1, 2].map((i) => <div key={i} className="skeleton" />)}

          {decisions && visible.length === 0 && (
            <div className="empty">
              <EmptyArt />
              <h3>{query ? 'No decisions match your search' : 'No decisions here yet'}</h3>
              <p>{query ? 'Try fewer words, or clear the search.' : 'Record the first one so your team stops re-debating it.'}</p>
              {!query && <button className="btn primary" onClick={() => setSheet({})}>Record a decision</button>}
            </div>
          )}

          <div data-tour="timeline">
          <LayoutGroup>
            {groups.map((g) => (
              <section key={g.month}>
                <div className="month">{g.month}</div>
                <div className="timeline">
                  <AnimatePresence initial={false}>
                    {g.items.map((d) => (
                      <DecisionRow key={d.id} d={d} index={rowIndex++} tour={rowIndex === 1} firstLoad={firstLoad.current}
                        selected={d.id === selectedId} onSelect={(id) => setSelectedId(id === selectedId ? null : id)} />
                    ))}
                  </AnimatePresence>
                </div>
              </section>
            ))}
          </LayoutGroup>
          </div>
        </div>
      </main>

      <Inspector decision={selected} onClose={() => setSelectedId(null)} onEdit={setSheet} onDelete={remove} />

      <AnimatePresence>
        {sheet && <Sheet key={sheet.id || 'new'} initial={sheet.id ? sheet : undefined} onSave={save} onCancel={() => setSheet(null)} />}
        {palette && <Palette decisions={decisions || []} onPick={(id) => { setSelectedId(id); setFilter('all'); setPalette(false); }} onClose={() => setPalette(false)} />}
      </AnimatePresence>
      <AnimatePresence>{tour && <Tour actions={tourActions} onClose={finishTour} />}</AnimatePresence>
      <Confetti key={burst} on={burst > 0} />
      <Toasts items={toasts} />
    </div>
  );
}
