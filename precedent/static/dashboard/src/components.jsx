import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { StatusIcon, SideIcon, StatIcon, Avatar } from './Art.jsx';

export const STATUSES = ['accepted', 'rejected', 'proposed', 'superseded'];
export const LABEL = { all: 'All decisions', accepted: 'Accepted', rejected: 'Rejected', proposed: 'Proposed', superseded: 'Superseded' };

export const fmtDate = (iso) =>
  new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso));
export const fmtMonth = (iso) => new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(new Date(iso));

/* Number that counts up when it changes */
export function CountUp({ value }) {
  const ref = useRef(null);
  const prev = useRef(0);
  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration: 0.7, ease: [0.32, 0.72, 0, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v); },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value]);
  return <span ref={ref}>0</span>;
}

export function Badge({ status }) {
  return <span className={`badge ${status}`}>{LABEL[status]}</span>;
}

export function Sidebar({ filter, setFilter, counts, onPalette }) {
  const items = ['all', ...STATUSES];
  return (
    <motion.aside className="sidebar glass" aria-label="Filters" data-tour="sidebar"
      initial={{ x: -36, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 240, damping: 30 }}>
      <div className="brand"><motion.div className="brand-mark" initial={{ rotate: -120, scale: 0.3, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }}
          whileHover={{ rotate: 10, scale: 1.1 }} whileTap={{ scale: 0.92 }} transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}>P</motion.div><span className="name">Precedent</span></div>
      <div className="side-title">Library</div>
      {items.map((key, n) => (
        <motion.button key={key} className="side-item" onClick={() => setFilter(key)} aria-pressed={filter === key}
          initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + n * 0.05, type: 'spring', stiffness: 300, damping: 28 }}
          whileTap={{ scale: 0.97 }}>
          {filter === key && <motion.span layoutId="side-pill" className="side-pill" />}
          <SideIcon kind={key} />
          <span className="label">{LABEL[key]}</span>
          <span className="count">{counts[key] ?? 0}</span>
        </motion.button>
      ))}
      <div className="side-foot">
        <button className="side-item" data-tour="quickfind" onClick={onPalette} style={{ padding: '5px 0' }}>
          <span className="label">Quick find</span><kbd style={{ marginLeft: 'auto' }}>⌘K</kbd>
        </button>
      </div>
    </motion.aside>
  );
}

export function Stats({ stats }) {
  const cards = [
    { l: 'Conflicts caught before they cost time', n: stats?.warningsRaised ?? 0, hero: true, icon: 'shield' },
    { l: 'Decisions on record', n: stats?.total ?? 0, icon: 'book' },
    { l: 'Rejected options remembered', n: stats?.rejected ?? 0, icon: 'ban' },
  ];
  return (
    <div className="stats" data-tour="stats">
      {cards.map((c, n) => (
        <motion.div key={c.l} className={`stat ${c.hero ? 'hero' : ''}`}
          initial={{ opacity: 0, y: 22, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.3 + n * 0.09, type: 'spring', stiffness: 220, damping: 24 }}
          whileHover={{ y: -4, scale: 1.015 }}>
          <span className="orb" /><StatIcon kind={c.icon} />
          <div className="n"><CountUp value={c.n} /></div>
          <div className="l">{c.l}</div>
        </motion.div>
      ))}
    </div>
  );
}

export function DecisionRow({ d, selected, onSelect, index, firstLoad, tour }) {
  const glow = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <motion.button
      layout="position"
      className={`row s-${d.status} ${selected ? 'selected' : ''}`}
      data-tour={tour ? 'row' : undefined}
      onMouseMove={glow}
      onClick={() => onSelect(d.id)}
      initial={firstLoad ? { opacity: 0, y: 14, filter: 'blur(4px)' } : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
      transition={firstLoad ? { delay: Math.min(index, 8) * 0.045, type: 'spring', stiffness: 300, damping: 30 } : undefined}
      whileHover={{ x: 3 }}
      whileTap={{ scale: 0.992 }}
    >
      {selected && <motion.span layoutId="row-ring" className="row-ring" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
      <span className="node dot" style={{ background: `var(--${d.status})` }} />
      <div className="row-head"><StatusIcon status={d.status} /><span className="row-title">{d.title}</span><Badge status={d.status} /></div>
      <div className="row-body">{d.decision}</div>
      <div className="meta">
        <span className="owner"><Avatar name={d.owner} /> {d.owner || 'Unassigned'}</span><span>{fmtDate(d.createdAt)}</span>
        {(d.tags || []).map((t) => <span key={t} className="tag">{t}</span>)}
      </div>
    </motion.button>
  );
}

export function Inspector({ decision, onClose, onEdit, onDelete }) {
  return (
    <motion.aside
      className="inspector glass"
      initial={{ width: 0 }} animate={{ width: decision ? 340 : 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 36 }}
      aria-label="Decision details" data-tour="inspector"
    >
      <AnimatePresence mode="wait">
        {decision && (
          <motion.div key={decision.id} className="inspector-inner"
            initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12, transition: { duration: 0.1 } }}>
            <button className="close" onClick={onClose} aria-label="Close details">×</button>
            <Badge status={decision.status} />
            <h2>{decision.title}</h2>
            <div className="field"><div className="k">Decision</div><div className="v">{decision.decision}</div></div>
            <div className="field"><div className="k">Why</div><div className="v">{decision.rationale || 'No rationale recorded.'}</div></div>
            <div className="field"><div className="k">Owner</div><div className="v owner"><Avatar name={decision.owner} /> {decision.owner || 'Unassigned'}</div></div>
            <div className="field"><div className="k">Recorded</div><div className="v">{fmtDate(decision.createdAt)}</div></div>
            {!!decision.links?.length && (
              <div className="field"><div className="k">Linked work</div>
                <div className="v">{decision.links.map((l) => l.label || l.key || l.url).join(', ')}</div></div>
            )}
            {!!decision.tags?.length && <div className="meta">{decision.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>}
            <div className="actions">
              <button className="btn" onClick={() => onEdit(decision)}>Edit</button>
              <button className="btn danger" onClick={() => onDelete(decision)}>Delete</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}

/* macOS-style sheet that drops from the top edge */
export function Sheet({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: '', decision: '', rationale: '', status: 'accepted', owner: '', tags: '', ...initial,
    tags: (initial?.tags || []).join(', '),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.title.trim() || !form.decision.trim()) { setError('Add a title and what was decided.'); return; }
    setBusy(true);
    try {
      await onSave({ ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) });
    } catch (e) {
      setError(e.message || 'Could not save. Try again.'); setBusy(false);
    }
  };

  return (
    <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onCancel}>
      <motion.div className="sheet" role="dialog" aria-modal="true" aria-label={initial?.id ? 'Edit decision' : 'New decision'}
        initial={{ y: '-105%' }} animate={{ y: 0 }} exit={{ y: '-105%' }}
        transition={{ type: 'spring', stiffness: 420, damping: 38 }}
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit(); }}>
        <h2>{initial?.id ? 'Edit decision' : 'Record a decision'}</h2>
        <div className="form-row"><label htmlFor="f-title">Title</label>
          <input id="f-title" className="input" autoFocus value={form.title} onChange={set('title')} placeholder="Use Postgres, not MongoDB" /></div>
        <div className="form-row"><label htmlFor="f-dec">What was decided</label>
          <textarea id="f-dec" className="textarea" value={form.decision} onChange={set('decision')} /></div>
        <div className="form-row"><label htmlFor="f-why">Why</label>
          <textarea id="f-why" className="textarea" value={form.rationale} onChange={set('rationale')} /></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="form-row" style={{ flex: 1 }}><label htmlFor="f-status">Status</label>
            <select id="f-status" className="select" value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}</select></div>
          <div className="form-row" style={{ flex: 1 }}><label htmlFor="f-owner">Owner</label>
            <input id="f-owner" className="input" value={form.owner} onChange={set('owner')} /></div>
        </div>
        <div className="form-row"><label htmlFor="f-tags">Tags (comma separated)</label>
          <input id="f-tags" className="input" value={form.tags} onChange={set('tags')} placeholder="database, architecture" /></div>
        <AnimatePresence>{error && <motion.p className="error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>{error}</motion.p>}</AnimatePresence>
        <div className="sheet-actions">
          <button className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn primary" onClick={submit} disabled={busy}>{busy ? 'Saving…' : initial?.id ? 'Save changes' : 'Record decision'}</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ⌘K quick find */
export function Palette({ decisions, onPick, onClose }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const results = useMemo(() => {
    const t = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!t.length) return decisions.slice(0, 6);
    return decisions.filter((d) => t.every((w) => `${d.title} ${d.decision} ${d.rationale} ${(d.tags || []).join(' ')}`.toLowerCase().includes(w))).slice(0, 8);
  }, [q, decisions]);

  useEffect(() => setActive(0), [q]);

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && results[active]) onPick(results[active].id);
  };

  return (
    <motion.div className="scrim palette-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.div className="palette glass" role="dialog" aria-label="Quick find"
        initial={{ opacity: 0, scale: 0.94, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
        onMouseDown={(e) => e.stopPropagation()}>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Search decisions and reasons" aria-label="Search decisions" />
        <div className="palette-list">
          {results.length === 0 && <div className="palette-hint">Nothing matches “{q}”. Try a different word.</div>}
          {results.map((d, i) => (
            <button key={d.id} className={`palette-item ${i === active ? 'active' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => onPick(d.id)}>
              {d.title}<span className="sub">{LABEL[d.status]} · {d.decision}</span>
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Toasts({ items }) {
  return (
    <div className="toasts" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div key={t.id} className="toast glass" layout
            initial={{ opacity: 0, x: 40, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}>
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
