import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, motionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

/* ---------- icon glyphs (drawn around 0,0) ---------- */
export function Glyph({ kind }) {
  const p = { stroke: '#fff', fill: 'none', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (kind === 'accepted') return <path {...p} d="M-5 0.5 L-1.5 4 L5.5 -4" />;
  if (kind === 'rejected') return <path {...p} d="M-4.5 -4.5 L4.5 4.5 M4.5 -4.5 L-4.5 4.5" />;
  if (kind === 'proposed') return <g {...p}><circle r="6" /><path d="M0 -3 V0.5 L2.8 2" /></g>;
  return <path {...p} d="M-5 -2.5 H4.5 L2 -5 M5 2.5 H-4.5 L-2 5" />;
}

export function StatusIcon({ status }) {
  return (
    <span className={`sicon ${status}`} aria-hidden="true">
      <svg viewBox="-9 -9 18 18" width="100%" height="100%"><Glyph kind={status} /></svg>
    </span>
  );
}

export function SideIcon({ kind }) {
  if (kind !== 'all') return <StatusIcon status={kind} />;
  return (
    <span className="sicon all" aria-hidden="true">
      <svg viewBox="-9 -9 18 18" width="100%" height="100%">
        <g fill="#fff">
          <rect x="-6" y="-6" width="5" height="5" rx="1.4" /><rect x="1" y="-6" width="5" height="5" rx="1.4" />
          <rect x="-6" y="1" width="5" height="5" rx="1.4" /><rect x="1" y="1" width="5" height="5" rx="1.4" />
        </g>
      </svg>
    </span>
  );
}

export function StatIcon({ kind }) {
  const p = { stroke: '#fff', fill: 'none', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <span className={`sticon ${kind}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20">
        {kind === 'shield' && <g {...p}><path d="M12 3 L19 6 V12 C19 16.5 16 19.8 12 21 C8 19.8 5 16.5 5 12 V6 Z" /><path d="M9 12 L11 14 L15 10" /></g>}
        {kind === 'book' && <g {...p}><path d="M5 5 C5 4.4 5.4 4 6 4 H18 V17 H6 C5.4 17 5 17.4 5 18 Z" /><path d="M5 18 C5 18.6 5.4 19 6 19 H18" /><path d="M9 8 H14 M9 11 H14" /></g>}
        {kind === 'ban' && <g {...p}><circle cx="12" cy="12" r="8" /><path d="M6.5 17.5 L17.5 6.5" /></g>}
      </svg>
    </span>
  );
}

const GRADS = [['#5ac8fa', '#0a84ff'], ['#bf5af2', '#5e5ce6'], ['#ff9f0a', '#ff453a'], ['#30d158', '#0a9f4a'], ['#ff6bd6', '#bf5af2'], ['#64d2ff', '#5e5ce6']];
export function Avatar({ name = '' }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
  let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [a, b] = GRADS[h % GRADS.length];
  return <span className="avatar" style={{ background: `linear-gradient(145deg,${a},${b})` }} title={name || 'Unassigned'}>{initials}</span>;
}

/* ---------- cursor tracking shared by every character ---------- */
const cursor = { x: motionValue(0), y: motionValue(0), ready: false };
function ensureCursor() {
  if (cursor.ready || typeof window === 'undefined') return;
  cursor.ready = true;
  cursor.x.set(window.innerWidth * 0.7);
  cursor.y.set(window.innerHeight * 0.3);
  window.addEventListener('pointermove', (e) => { cursor.x.set(e.clientX); cursor.y.set(e.clientY); }, { passive: true });
}
ensureCursor();

const INK = '#2a1d2e';
const stroke = { stroke: INK, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };

function mouthFor(mood) {
  if (mood === 'rejected') return <path {...stroke} d="M-5 12.5 Q0 7.5 5 12.5" />;
  if (mood === 'proposed') return <circle {...stroke} cx="0" cy="10.5" r="2" />;
  if (mood === 'superseded') return <path {...stroke} d="M-4.5 10.5 H4.5" />;
  return <path {...stroke} d="M-5.5 8 Q0 14 5.5 8" />;
}

/* Eyes follow the cursor, blink on their own, mouth opens when the cursor is near */
function Face({ mood, px, py, near, eyeX = 7.5, eyeY = -3, scale = 1, delay = 0, mouth = true }) {
  const mouthOpacity = useTransform(near, [0.45, 0.8], [1, 0]);
  const gasp = useTransform(near, [0.45, 0.8], [0, 1]);
  return (
    <g transform={`scale(${scale})`}>
      {mood === 'accepted' && mouth && (
        <>
          <circle cx="-13" cy="7.5" r="2.8" fill="#ff7a90" opacity=".4" />
          <circle cx="13" cy="7.5" r="2.8" fill="#ff7a90" opacity=".4" />
        </>
      )}
      {[-eyeX, eyeX].map((cx) => (
        <g key={cx} transform={`translate(${cx} ${eyeY})`}>
          <g className="eye" style={{ animationDelay: `${delay}s` }}>
            <ellipse rx="5.4" ry="6.4" fill="#fff" />
            <motion.g style={{ x: px, y: py }}>
              <circle r="2.9" fill="#1d1d1f" />
              <circle cx="-0.9" cy="-1" r="0.95" fill="#fff" />
            </motion.g>
          </g>
        </g>
      ))}
      {mood === 'rejected' && (
        <g {...stroke}><path d="M-12.5 -12.5 L-3.5 -9" /><path d="M12.5 -12.5 L3.5 -9" /></g>
      )}
      {mood === 'proposed' && <path {...stroke} d="M3.5 -12.5 Q8 -16 12.5 -12.5" />}
      {mouth && (
        <>
          <motion.g style={{ opacity: mouthOpacity }}>{mouthFor(mood)}</motion.g>
          <motion.ellipse cx="0" cy="10" rx="3.6" ry="4.4" fill="#4a1d33" style={{ opacity: gasp }} />
        </>
      )}
    </g>
  );
}

function Character({ x, y, r = 23, fill, mood = 'accepted', badge, cls = '', depth = 5, delay = 0, body, eyeX, eyeY, faceScale, mouth = true }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const px = useSpring(0, { stiffness: 240, damping: 20, mass: 0.6 });
  const py = useSpring(0, { stiffness: 240, damping: 20, mass: 0.6 });
  const sx = useSpring(0, { stiffness: 120, damping: 16 });
  const sy = useSpring(0, { stiffness: 120, damping: 16 });
  const lean = useSpring(0, { stiffness: 120, damping: 14 });
  const near = useSpring(0, { stiffness: 160, damping: 18 });
  const hop = useSpring(0, { stiffness: 420, damping: 12 });
  const bodyY = useTransform([sy, hop], ([a, b]) => a + b);
  const grow = useTransform(near, (v) => 1 + v * 0.12);

  useEffect(() => {
    ensureCursor();
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const b = el.getBoundingClientRect();
      const vx = cursor.x.get() - (b.left + b.width / 2);
      const vy = cursor.y.get() - (b.top + b.height / 2);
      const dist = Math.hypot(vx, vy) || 1;
      const k = Math.min(1, dist / 140);
      px.set((vx / dist) * 2.4 * k);
      py.set((vy / dist) * 3.2 * k);
      near.set(Math.max(0, 1 - dist / 210));
      if (!reduce) {
        lean.set(Math.max(-10, Math.min(10, vx / 38)));
        sx.set((vx / dist) * depth * k);
        sy.set((vy / dist) * depth * k);
      }
    };
    update();
    const a = cursor.x.on('change', update);
    const c = cursor.y.on('change', update);
    return () => { a(); c(); };
  }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  const jump = () => { if (reduce) return; hop.set(-18); setTimeout(() => hop.set(0), 160); };
  const fs = faceScale ?? r / 23;

  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`float ${cls}`}>
        <motion.g ref={ref} onClick={jump} style={{ x: sx, y: bodyY, rotate: lean, scale: grow, cursor: 'pointer' }}>
          {body || (
            <>
              <circle r={r + 6} fill="rgba(255,255,255,.18)" />
              <circle r={r} fill={fill} />
            </>
          )}
          <Face mood={mood} px={px} py={py} near={near} scale={fs} delay={delay} eyeX={eyeX} eyeY={eyeY} mouth={mouth} />
          {badge && (
            <g transform={`translate(${r * 0.74} ${r * 0.74})`}>
              <circle r="8.5" fill={fill} stroke="#fff" strokeWidth="2" />
              <g transform="scale(.66)"><Glyph kind={badge} /></g>
            </g>
          )}
        </motion.g>
      </g>
    </g>
  );
}

/* ---------- hero banner ---------- */
function HeroArt() {
  const ax = useSpring(useTransform(cursor.x, (v) => ((v / (typeof window === 'undefined' ? 1 : window.innerWidth)) - 0.5) * -14), { stiffness: 60, damping: 18 });
  const ay = useSpring(useTransform(cursor.y, (v) => ((v / (typeof window === 'undefined' ? 1 : window.innerHeight)) - 0.5) * -10), { stiffness: 60, damping: 18 });
  const reduce = useReducedMotion();

  const nodes = [
    { x: 78, y: 62, k: 'accepted', c: 'url(#gGreen)', cls: 'f1', mood: 'accepted', d: 0 },
    { x: 346, y: 58, k: 'rejected', c: 'url(#gRed)', cls: 'f2', mood: 'rejected', d: 1.3 },
    { x: 66, y: 202, k: 'proposed', c: 'url(#gAmber)', cls: 'f3', mood: 'proposed', d: 2.6 },
    { x: 352, y: 208, k: 'superseded', c: 'url(#gGrey)', cls: 'f4', mood: 'superseded', d: 0.7 },
    { x: 214, y: 28, k: 'accepted', c: 'url(#gBlue)', cls: 'f5', mood: 'accepted', d: 2, r: 16 },
  ];
  const coreBody = (
    <>
      <rect x="-38" y="-38" width="76" height="76" rx="22" fill="url(#gCore)" />
      <text textAnchor="middle" y="17" fontSize="34" fontWeight="700" fill="#5e5ce6" fontFamily="-apple-system, system-ui, sans-serif">P</text>
    </>
  );

  return (
    <motion.div className="banner-art" aria-hidden="true" style={reduce ? undefined : { x: ax, y: ay }}>
      <svg viewBox="0 0 420 260">
        <defs>
          <linearGradient id="gGreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6ee7a0" /><stop offset="1" stopColor="#16a34a" /></linearGradient>
          <linearGradient id="gRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a80" /><stop offset="1" stopColor="#e5362d" /></linearGradient>
          <linearGradient id="gAmber" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd166" /><stop offset="1" stopColor="#f08c00" /></linearGradient>
          <linearGradient id="gGrey" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c7c7cc" /><stop offset="1" stopColor="#7c7c82" /></linearGradient>
          <linearGradient id="gBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8fd8ff" /><stop offset="1" stopColor="#0a84ff" /></linearGradient>
          <linearGradient id="gCore" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="1" stopColor="#d9d6ff" stopOpacity="0.9" /></linearGradient>
        </defs>
        <g className="spin">
          <circle cx="210" cy="130" r="120" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
          <circle cx="210" cy="130" r="82" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="1.5" strokeDasharray="1 8" strokeLinecap="round" />
        </g>
        {nodes.map((n) => (
          <path key={n.cls} className="flow" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2" strokeLinecap="round"
            d={`M210 130 Q ${(210 + n.x) / 2} ${(130 + n.y) / 2 - 26} ${n.x} ${n.y}`} />
        ))}
        <circle className="pulse-ring" cx="210" cy="130" r="40" fill="none" stroke="#fff" strokeWidth="2" />
        <circle className="pulse-ring d2" cx="210" cy="130" r="40" fill="none" stroke="#fff" strokeWidth="2" />

        <Character x={210} y={130} cls="f6" body={coreBody} mood="accepted" eyeX={12} eyeY={-24} faceScale={0.85} mouth={false} depth={3} delay={0.4} />
        {nodes.map((n) => (
          <Character key={n.cls} x={n.x} y={n.y} r={n.r || 23} fill={n.c} mood={n.mood} badge={n.r ? undefined : n.k} cls={n.cls} delay={n.d} depth={5} />
        ))}

        {[[150, 40, 't1'], [300, 130, 't2'], [120, 150, 't3'], [270, 232, 't4']].map(([x, y, c]) => (
          <path key={c} className={`twinkle ${c}`} transform={`translate(${x} ${y})`} d="M0 -6 V6 M-6 0 H6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        ))}
      </svg>
      <div className="banner-hint">Move your cursor. Click a character.</div>
    </motion.div>
  );
}

export function Hero({ onNew, onTour }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    ref.current.style.setProperty('--bx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--by', `${e.clientY - r.top}px`);
  };
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const rise = (i) => ({
    initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 },
    transition: { delay: 0.25 + i * 0.09, type: 'spring', stiffness: 220, damping: 24 },
  });
  return (
    <motion.section ref={ref} onPointerMove={move} className="banner" data-tour="banner"
      initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 26, delay: 0.1 }}>
      <span className="banner-spot" />
      <div className="banner-copy">
        <motion.span className="live-pill" {...rise(0)}><i /> Watching your Jira issues</motion.span>
        <motion.h2 {...rise(1)}>{greet}. Never debate the same decision twice.</motion.h2>
        <motion.p {...rise(2)}>Precedent remembers what your team decided and why, and speaks up when new work clashes with it.</motion.p>
        <motion.div className="banner-actions" {...rise(3)}>
          <motion.button className="btn light" whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} onClick={onNew}>Record a decision</motion.button>
          <motion.button className="btn ghost" whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} onClick={onTour}>Take a tour</motion.button>
        </motion.div>
      </div>
      <HeroArt />
    </motion.section>
  );
}

/* ---------- empty state ---------- */
export function EmptyArt() {
  return (
    <svg className="empty-art" viewBox="0 0 220 150" aria-hidden="true">
      <defs>
        <linearGradient id="eA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5ac8fa" /><stop offset="1" stopColor="#0a84ff" /></linearGradient>
        <linearGradient id="eB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bf5af2" /><stop offset="1" stopColor="#5e5ce6" /></linearGradient>
      </defs>
      <ellipse cx="110" cy="132" rx="62" ry="8" fill="rgba(120,120,128,.18)" className="shadow" />
      <g className="float f1"><rect x="48" y="38" width="92" height="64" rx="12" fill="url(#eB)" opacity=".55" transform="rotate(-9 94 70)" /></g>
      <g className="float f2"><rect x="76" y="34" width="92" height="64" rx="12" fill="url(#eA)" opacity=".75" transform="rotate(7 122 66)" /></g>
      <g className="float f3">
        <rect x="62" y="40" width="96" height="68" rx="13" fill="#fff" stroke="rgba(60,60,67,.15)" />
        <rect x="74" y="54" width="44" height="7" rx="3.5" fill="#0a84ff" opacity=".85" />
        <rect x="74" y="68" width="72" height="5" rx="2.5" fill="#c7c7cc" />
        <rect x="74" y="79" width="60" height="5" rx="2.5" fill="#c7c7cc" />
        <circle cx="146" cy="94" r="8" fill="#30d158" /><path d="M142.5 94 L145.2 96.7 L150 91.5" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Character x={178} y={46} r={17} fill="url(#eA)" mood="accepted" cls="f2" depth={3} faceScale={0.74} />
      {[[40, 30, 't1'], [176, 112, 't3']].map(([x, y, c]) => (
        <path key={c} className={`twinkle ${c}`} transform={`translate(${x} ${y})`} d="M0 -6 V6 M-6 0 H6" stroke="#0a84ff" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  );
}

/* ---------- confetti burst after recording a decision ---------- */
export function Confetti({ on }) {
  const [show, setShow] = useState(on);
  useEffect(() => { if (!on) return undefined; setShow(true); const t = setTimeout(() => setShow(false), 1700); return () => clearTimeout(t); }, [on]);
  const bits = useMemo(() => Array.from({ length: 28 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 28 + Math.random() * 0.4;
    const d = 130 + Math.random() * 190;
    return {
      dx: Math.cos(a) * d, dy: Math.sin(a) * d - 60, rot: Math.random() * 720 - 360,
      c: ['#0a84ff', '#5ac8fa', '#bf5af2', '#30d158', '#ff9f0a', '#ff6bd6'][i % 6],
      w: 6 + Math.random() * 6, delay: Math.random() * 0.08,
    };
  }), []);
  if (!show) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <span key={i} style={{ '--dx': `${b.dx}px`, '--dy': `${b.dy}px`, '--rot': `${b.rot}deg`, background: b.c, width: b.w, height: b.w * 0.55, animationDelay: `${b.delay}s` }} />
      ))}
    </div>
  );
}
