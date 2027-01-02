import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

export const field = 'w-full min-h-[44px] rounded-xl bg-white/5 border border-white/15 px-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-300';
export const btn = 'min-h-[44px] rounded-xl px-4 font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-40';
export const gold = btn + ' bg-gradient-to-r from-amber-200 to-amber-500 text-emerald-950 hover:brightness-110';
export const ghost = btn + ' border border-white/15 hover:bg-white/10';
export const pkr = (n) => 'PKR ' + Number(n).toLocaleString('en-PK');

export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });

export function Field({ label, as: As = 'input', ...p }) {
  return <label className="block text-sm text-slate-300">{label}<As className={field + ' mt-1'} {...p} /></label>;
}

export function Tilt({ children, className = '', ...p }) {
  const still = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const move = (e) => {
    if (still || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    y.set(((e.clientX - r.left) / r.width - 0.5) * 12);
    x.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
  };
  return (
    <motion.article {...p} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}
      style={{ rotateX: x, rotateY: y, transformPerspective: 900 }}
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.02 }} className={className}>
      {children}
    </motion.article>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1219] p-5"
        initial={{ rotateX: -25, y: 60, scale: 0.9 }} animate={{ rotateX: 0, y: 0, scale: 1 }} exit={{ y: 40, scale: 0.95 }} style={{ transformPerspective: 1000 }}>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2><button className={ghost} onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </motion.div>
    </motion.div>
  );
}
