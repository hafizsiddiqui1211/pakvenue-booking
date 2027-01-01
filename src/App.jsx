import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { supabase } from './supabase';
import { AuthForm, BookingForm, VenueForm } from './forms';
import { Tilt, field, gold, ghost, pkr } from './ui';

const tone = { pending: 'text-amber-300', confirmed: 'text-emerald-300', completed: 'text-sky-300', rejected: 'text-rose-300', cancelled: 'text-slate-400' };

export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('customer');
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
    if (!user) { setBookings([]); setRole('customer'); setTab('explore'); return; }
    const [p, b] = await Promise.all([
      supabase.from('profiles').select('role').eq('id', user.id).single(),
      supabase.from('bookings').select('*, venues(name, owner_id)').order('created_at', { ascending: false }),
    ]);
    setRole(p.data?.role ?? 'customer');
    if (b.error) return notify(b.error.message);
    setBookings(b.data);
  }, [user?.id, notify]);
  useEffect(() => { load(); }, [load]);

  const manager = role === 'owner' || role === 'admin';
  const mine = (o) => role === 'admin' || o === user?.id;
  const done = () => { close(); load(); };

  const setStatus = async (id, status) => {
    const { error } = await supabase.rpc('set_booking_status', { p_booking: id, p_status: status });
    notify(error ? (error.code === '23505' ? 'That slot already has a confirmed booking.' : error.message) : `Booking ${status}.`);
    load();
  };
  const upload = async (b, file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return notify('File must be 5 MB or smaller.');
    const path = `${b.id}/${Date.now()}.${file.name.split('.').pop()}`;
    let { error } = await supabase.storage.from('payment-proofs').upload(path, file);
    if (!error) ({ error } = await supabase.rpc('attach_proof', { p_booking: b.id, p_path: path }));
    notify(error ? error.message : 'Payment proof uploaded.');
    load();
  };
  const viewProof = async (path) => {
    const w = window.open('', '_blank');
    const { data, error } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 120);
    if (error) { w?.close(); return notify(error.message); }
    if (w) w.location = data.signedUrl;
  };
  const venueStatus = async (v, status) => {
    const { error } = await supabase.from('venues').update({ status }).eq('id', v.id);
    notify(error ? error.message : 'Venue updated.');
    load();
  };

  const list = (items, asManager) => (
    <div className="space-y-3">
      {!items.length && <p className="text-slate-400">No bookings yet.</p>}
      {items.map((b) => (
        <motion.div layout key={b.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="mr-auto">
            <p className="font-semibold">{b.venues?.name} <span className={'ml-2 text-sm capitalize ' + tone[b.status]}>{b.status}</span></p>
            <p className="text-sm text-slate-400">{b.event_date} · {b.slot} · {b.guests} guests · {pkr(b.price_pkr)}</p>
            {asManager && <p className="text-sm text-slate-400">{b.contact_name} · {b.contact_phone}</p>}
          </div>
          {b.proof_path && <button className={ghost} onClick={() => viewProof(b.proof_path)}>View proof</button>}
          {!asManager && b.status === 'pending' && <>
            <label className={ghost + ' flex cursor-pointer items-center focus-within:ring-2'}>{b.proof_path ? 'Replace proof' : 'Upload payment proof'}
              <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => upload(b, e.target.files[0])} /></label>
            <button className={ghost} onClick={() => setStatus(b.id, 'cancelled')}>Cancel</button>
          </>}
          {asManager && b.status === 'pending' && <><button className={gold} onClick={() => setStatus(b.id, 'confirmed')}>Confirm</button><button className={ghost} onClick={() => setStatus(b.id, 'rejected')}>Reject</button></>}
          {asManager && b.status === 'confirmed' && <><button className={ghost} onClick={() => setStatus(b.id, 'completed')}>Complete</button><button className={ghost} onClick={() => setStatus(b.id, 'cancelled')}>Cancel</button></>}
        </motion.div>
      ))}
    </div>
  );

  const owned = bookings.filter((b) => mine(b.venues?.owner_id));
  const shown = venues.filter((v) => v.status !== 'archived' && `${v.name} ${v.city} ${v.area} ${v.category}`.toLowerCase().includes(query.toLowerCase()));
  const tabs = [['explore', 'Explore'], ...(user ? [['bookings', 'My bookings']] : []), ...(manager ? [['dashboard', 'Owner dashboard']] : [])];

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
                        <p className="font-bold text-amber-300">{pkr(v.price_pkr)}</p>
                        <button className={gold + ' w-full'} disabled={v.status !== 'available'} onClick={() => setModal(user ? { type: 'book', venue: v } : { type: 'auth' })}>{v.status === 'available' ? 'Book now' : 'Under maintenance'}</button>
                      </div>
                    </Tilt>
                  ))}
                </div>
              </>}
              {tab === 'bookings' && <><h1 className="my-5 text-2xl font-bold">My bookings</h1>{list(bookings.filter((b) => b.customer_id === user?.id), false)}</>}
              {tab === 'dashboard' && manager && <>
                <div className="my-5 flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">Owner dashboard</h1><button className={gold} onClick={() => setModal({ type: 'venue' })}>Add venue</button></div>
                <div className="mb-6 grid gap-3 sm:grid-cols-3">
                  {[['Pending requests', owned.filter((b) => b.status === 'pending').length], ['Confirmed bookings', owned.filter((b) => b.status === 'confirmed').length], ['Confirmed and completed value', pkr(owned.filter((b) => ['confirmed', 'completed'].includes(b.status)).reduce((s, b) => s + b.price_pkr, 0))]].map(([k, n]) => (
                    <Tilt key={k} className="rounded-2xl border border-amber-300/25 bg-emerald-950/60 p-4"><p className="text-sm text-slate-300">{k}</p><p className="text-2xl font-bold text-amber-200">{n}</p></Tilt>
                  ))}
                </div>
                {list(owned, true)}
                <h2 className="mb-3 mt-8 text-lg font-bold">Venues</h2>
                {venues.filter((v) => mine(v.owner_id)).map((v) => (
                  <label key={v.id} className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-white/10 p-3">{v.name}
                    <select className={field + ' max-w-[10rem] [&>option]:bg-slate-900'} value={v.status} onChange={(e) => venueStatus(v, e.target.value)}>
                      {['available', 'maintenance', 'archived'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </label>
                ))}
              </>}
            </motion.section>
          </AnimatePresence>
        </main>

        <AnimatePresence>
          {modal?.type === 'auth' && <AuthForm key="a" onClose={close} notify={notify} />}
          {modal?.type === 'book' && <BookingForm key="b" venue={modal.venue} onClose={close} notify={notify} onDone={done} />}
          {modal?.type === 'venue' && <VenueForm key="v" onClose={close} notify={notify} onDone={done} />}
        </AnimatePresence>
        <div aria-live="polite" className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
          <AnimatePresence>{toast && <motion.p initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="rounded-xl border border-amber-300/40 bg-[#0d1219] px-4 py-3">{toast}</motion.p>}</AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
