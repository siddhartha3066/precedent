import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  {
    title: 'Welcome to Precedent',
    body: 'Precedent is your team’s memory for decisions. Write down what you decided and why, and nobody has to argue about it twice. This 1-minute tour shows every part of the screen.',
  },
  {
    target: '[data-tour="banner"]',
    title: 'Your welcome banner',
    body: 'The animated picture shows how Precedent works: every decision (accepted, rejected, proposed or superseded) connects back to the core. The two buttons let you record a decision or replay this tour.',
  },
  {
    target: '[data-tour="sidebar"]',
    title: 'The library',
    body: 'Every decision has a status. Click one to show only those decisions. Green is accepted, red is rejected, orange is proposed, and grey is superseded (replaced by a newer decision). The number is how many you have.',
  },
  {
    target: '[data-tour="quickfind"]',
    title: 'Quick find',
    body: 'Press ⌘K (Ctrl+K on Windows) from anywhere to search every decision and reason at once. Use the arrow keys, then press Return to open one.',
  },
  {
    target: '[data-tour="search"]',
    title: 'Search',
    body: 'Type here to narrow the list below as you type. It looks at titles, decisions, reasons and tags.',
  },
  {
    target: '[data-tour="new"]',
    title: 'New decision',
    body: 'Click this (or press ⌘N) to record a decision. A short form slides down. You only need a title and what was decided, but adding the reason is what makes it useful later.',
  },
  {
    target: '[data-tour="stats"]',
    title: 'Your numbers',
    body: 'The blue card counts warnings Precedent posted on Jira issues that clashed with a past decision. The others show how many decisions you have recorded and how many options your team already rejected.',
  },
  {
    target: ['[data-tour="row"]', '[data-tour="timeline"]'],
    title: 'The timeline',
    body: 'Decisions are grouped by month, newest first. Each card shows the title, a status badge, a short summary, the owner, the date and tags. Click a card to see everything.',
  },
  {
    before: 'select',
    target: '[data-tour="inspector"]',
    title: 'Details panel',
    body: 'This panel opens when you pick a decision. It shows the full decision, the reason behind it, the owner and linked Jira work. Use Edit to change it or Delete to remove it.',
  },
  {
    target: '[data-tour="help"]',
    title: 'You’re ready',
    body: 'Open an issue in Jira to see related decisions in its side panel, or ask the Precedent agent in Rovo, “Why did we choose X?” Click this button any time to replay the tour.',
  },
];

const CARD_W = 330;
const CARD_H = 210;
const GAP = 18;
const PAD = 8;

const findEl = (target) => {
  for (const s of [].concat(target || [])) {
    const el = document.querySelector(s);
    if (el) return el;
  }
  return null;
};

function placeCard(rect, vw, vh) {
  if (!rect) return { x: (vw - CARD_W) / 2, y: (vh - CARD_H) / 2 };
  const right = vw - (rect.x + rect.w);
  const left = rect.x;
  const below = vh - (rect.y + rect.h);
  let x; let y;
  if (right >= CARD_W + GAP + 12) { x = rect.x + rect.w + GAP; y = rect.y + rect.h / 2 - CARD_H / 2; }
  else if (left >= CARD_W + GAP + 12) { x = rect.x - CARD_W - GAP; y = rect.y + rect.h / 2 - CARD_H / 2; }
  else if (below >= CARD_H + GAP) { x = rect.x + rect.w / 2 - CARD_W / 2; y = rect.y + rect.h + GAP; }
  else { x = rect.x + rect.w / 2 - CARD_W / 2; y = rect.y - CARD_H - GAP; }
  return {
    x: Math.max(12, Math.min(x, vw - CARD_W - 12)),
    y: Math.max(12, Math.min(y, vh - CARD_H - 12)),
  };
}

export default function Tour({ actions, onClose }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState(null);
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  const next = () => (last ? onClose() : setI((n) => n + 1));
  const back = () => setI((n) => Math.max(0, n - 1));

  // Run the step's setup action (e.g. open the details panel)
  useEffect(() => {
    if (step.before) actions?.[step.before]?.();
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow the target while layout animations settle (about 1.1s), then on resize
  useEffect(() => {
    let raf; let stop = false;
    const started = performance.now();
    findEl(step.target)?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });

    const measure = () => {
      const el = findEl(step.target);
      if (!el) { setRect(null); return; }
      const r = el.getBoundingClientRect();
      const next = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
      setRect((prev) => (prev && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h ? prev : next));
    };
    const tick = (t) => {
      measure();
      if (!stop && t - started < 1100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onResize = () => { setVp({ w: window.innerWidth, h: window.innerHeight }); measure(); };
    window.addEventListener('resize', onResize);
    return () => { stop = true; cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
      else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const spot = rect
    ? { x: rect.x - PAD, y: rect.y - PAD, width: rect.w + PAD * 2, height: rect.h + PAD * 2, borderColor: '#0a84ff' }
    : { x: vp.w / 2, y: vp.h / 2, width: 0, height: 0, borderColor: 'rgba(10,132,255,0)' };
  const card = placeCard(rect, vp.w, vp.h);
  const spring = { type: 'spring', stiffness: 210, damping: 28, mass: 0.9 };

  return (
    <motion.div className="tour-root" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}
      role="dialog" aria-modal="true" aria-label="Dashboard tour">
      <motion.div className="tour-spot" initial={false} animate={spot} transition={spring} />

      <motion.div className="tour-card glass" style={{ width: CARD_W, minHeight: CARD_H }}
        initial={{ opacity: 0, scale: 0.92, x: card.x, y: card.y + 14 }}
        animate={{ opacity: 1, scale: 1, x: card.x, y: card.y }}
        exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
        transition={{ ...spring, opacity: { duration: 0.25 } }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={i} className="tour-copy"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </motion.div>
        </AnimatePresence>

        <div className="tour-foot">
          <div className="tour-dots" aria-hidden>
            {STEPS.map((_, n) => (
              <motion.span key={n} animate={{ width: n === i ? 18 : 6, opacity: n <= i ? 1 : 0.35 }} />
            ))}
          </div>
          <span className="tour-count">{i + 1} of {STEPS.length}</span>
          <div className="tour-btns">
            {!last && <button className="btn" onClick={onClose}>Skip</button>}
            {i > 0 && <button className="btn" onClick={back}>Back</button>}
            <motion.button className="btn primary" whileTap={{ scale: 0.95 }} onClick={next} autoFocus>
              {last ? 'Finish' : i === 0 ? 'Start tour' : 'Next'}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
