import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from './api.js';
import { Badge, Sheet, Toasts } from './components.jsx';

/* Compact view for the Jira issue panel */
export default function PanelView({ issueKey }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(false);
  const [toasts, setToasts] = useState([]);

  const load = () => api.related({ issueKey }).then(setData).catch((e) => setError(e.message || 'Could not load related decisions.'));
  useEffect(() => { load(); }, [issueKey]);

  const save = async (d) => {
    await api.create({ ...d, links: issueKey ? [{ label: issueKey }] : [] });
    setSheet(false);
    setToasts([{ id: Date.now(), text: 'Decision recorded' }]);
    setTimeout(() => setToasts([]), 2200);
    load();
  };

  return (
    <div className="panel" style={{ position: 'relative', minHeight: 120 }}>
      <div className="app-bar">
        <span className="t">Related decisions</span>
        <button className="btn" onClick={() => setSheet(true)}>Record decision</button>
      </div>
      {error && <p className="error">{error}</p>}
      {!data && !error && <div className="skeleton" />}
      {data && data.matches.length === 0 && (
        <div className="empty" style={{ padding: '18px 0' }}>Nothing on record matches this issue yet.</div>
      )}
      <AnimatePresence>
        {data?.matches.map((m, i) => (
          <motion.div key={m.id} className="match" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <div className="row-head"><span className="row-title">{m.title}</span><Badge status={m.status} /></div>
            <p>{m.rationale}</p>
            <div className="rel">
              <span>Relevance</span>
              <div className="bar"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: Math.min(1, m.score) }} transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease: [0.32, 0.72, 0, 1] }} /></div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      <AnimatePresence>{sheet && <Sheet onSave={save} onCancel={() => setSheet(false)} />}</AnimatePresence>
      <Toasts items={toasts} />
    </div>
  );
}
