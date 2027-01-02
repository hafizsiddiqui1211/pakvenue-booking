import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { supabase } from './supabase';
import { AuthForm, BookingForm } from './forms';
import BookingList from './BookingList';
import { Tilt, field, gold, ghost, pkr } from './ui';

export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('explore');
  const [venues, setVenues] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const notify = useCallback((m) => setToast(m), []);
  const close = useCallback(() => setModal(null), []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 4500); return () => clearTimeout(t); }, [toast]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    const v = await supabase.from('venues').select('*').order('name');
    if (v.error) return notify(v.error.message);
    setVenues(v.data);
    if (!user) { setBookings([]); setTab('explore'); return; }
    const b = await supabase.from('bookings').select('*, venues(name, owner_id)').eq('customer_id', user.id).order('created_at', { ascending: false });
    if (b.error) return notify(b.error.message);
    setBookings(b.data);
  }, [user?.id, notify]);
  useEffect(() => { load(); }, [load]);

  const done = () => { close(); load(); };

  const shown = venues.filter((v) => v.status !== 'archived' && `${v.name} ${v.city} ${v.area} ${v.category}`.toLowerCase().includes(query.toLowerCase()));
  const tabs = [['explore', 'Explore'], ...(user ? [['bookings', 'My bookings']] : [])];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#06080c] text-slate-100">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06080c]/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 p-3">
            <motion.img src="/logo.svg" alt="" className="h-11 w-11" initial={{ rotateY: -180, scale: 0.4 }} animate={{ rotateY: 0, scale: 1 }} whileHover={{ rotateY: 360 }} transition={{ duration: 0.9 }} />
            <span className="mr-auto font-serif text-2xl font-bold">Pak<span className="text-amber-300">Venue</span></span>
            <nav className="flex gap-1">
              {tabs.map(([id, label]) => (
                <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined} className="relative min-h-[44px] px-3 text-sm">
                  {tab === id && <motion.span layoutId="pill" className="absolute inset-0 rounded-xl bg-white/10" />}<span className="relative">{label}</span>
                </button>
              ))}
            </nav>
            {user ? <button className={ghost} onClick={() => supabase.auth.signOut()}>Sign out</button> : <button className={gold} onClick={() => setModal({ type: 'auth' })}>Sign in</button>}
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-4">
          <AnimatePresence mode="wait">
            <motion.section key={tab} initial={{ opacity: 0, rotateY: 8, y: 20 }} animate={{ opacity: 1, rotateY: 0, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} style={{ transformPerspective: 1200 }}>
              {tab === 'explore' && <>
                <h1 className="mt-6 font-serif text-4xl font-bold sm:text-5xl">Find your <span className="text-amber-300">perfect venue</span></h1>
                <input aria-label="Search venues" className={field + ' my-5 max-w-md'} placeholder="Search by name, city, area or category" value={query} onChange={(e) => setQuery(e.target.value)} />
                {!shown.length && <p className="text-slate-400">No venues to show.</p>}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {shown.map((v) => (
                    <Tilt key={v.id} className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl">
                      <div className="h-44 bg-gradient-to-br from-emerald-900 to-[#0d1219]">{v.image_url && <img src={v.image_url} alt={v.name} loading="lazy" className="h-full w-full object-cover" />}</div>
                      <div className="space-y-2 p-4">
                        <h2 className="text-lg font-bold">{v.name}</h2>
                        <p className="text-sm text-slate-400">{v.category} · {v.area}, {v.city} · up to {v.capacity}</p>
                        <p className="text-sm text-slate-300">{v.description}</p>
                        <p className="font-bold text-amber-300">{pkr(v.price_pkr)} hall rent <span className="font-normal text-slate-300">+ {pkr(v.per_head_pkr)} per guest</span></p>
                        <button className={gold + ' w-full'} disabled={v.status !== 'available'} onClick={() => setModal(user ? { type: 'book', venue: v } : { type: 'auth' })}>{v.status === 'available' ? 'Book now' : 'Under maintenance'}</button>
                      </div>
                    </Tilt>
                  ))}
                </div>
              </>}
              {tab === 'bookings' && <><h1 className="my-5 text-2xl font-bold">My bookings</h1><BookingList items={bookings} notify={notify} load={load} /></>}
            </motion.section>
          </AnimatePresence>
        </main>

        <AnimatePresence>
          {modal?.type === 'auth' && <AuthForm key="a" onClose={close} notify={notify} />}
          {modal?.type === 'book' && <BookingForm key="b" venue={modal.venue} onClose={close} notify={notify} onDone={done} />}
        </AnimatePresence>
        <div aria-live="polite" className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
          <AnimatePresence>{toast && <motion.p initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="rounded-xl border border-amber-300/40 bg-[#0d1219] px-4 py-3">{toast}</motion.p>}</AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
