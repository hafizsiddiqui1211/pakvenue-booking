import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import { AuthForm, VenueForm } from './forms';
import BookingList from './BookingList';
import { field, gold, ghost, pkr } from './ui';

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [role, setRole] = useState(null);
  const [venues, setVenues] = useState([]);
  const [bookings, setBookings] = useState([]);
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

    if (!user) return setRole(null);
    const p = await supabase.from('profiles').select('role').eq('id', user.id).single();
    const r = p.data?.role ?? 'customer';
    setRole(r);
    if (r === 'customer') return;
    const [v, b] = await Promise.all([
      supabase.from('venues').select('*').order('name'),
      supabase.from('bookings').select('*, venues(name, owner_id)').order('event_date'),
    ]);
    if (v.error || b.error) return notify((v.error || b.error).message);
    setVenues(v.data.filter((x) => r === 'admin' || x.owner_id === user.id));
    setBookings(b.data.filter((x) => r === 'admin' || x.venues?.owner_id === user.id));
  }, [user?.id, notify]);
  useEffect(() => { load(); }, [load]);

  const saveVenue = async (id, change) => {
    const { error } = await supabase.from('venues').update(change).eq('id', id);
    notify(error ? error.message : 'Venue updated.');
    load();
  };
  const count = (s) => bookings.filter((b) => b.status === s).length;
  const value = bookings.filter((b) => ['confirmed', 'completed'].includes(b.status)).reduce((s, b) => s + b.price_pkr, 0);

  let body = <p>Loading…</p>;
  if (user === null) body = <button className={gold} onClick={() => setModal('auth')}>Sign in</button>;
  else if (role === 'customer') body = <p>Page not found. <a className="underline" href="/">Go to PakVenue</a></p>;
  else if (role) body = <>
    <div className="mb-6 grid gap-3 sm:grid-cols-4">
      {[['Pending', count('pending')], ['Confirmed', count('confirmed')], ['Completed', count('completed')], ['Booking value', pkr(value)]].map(([k, n]) => (
        <div key={k} className="rounded-2xl border border-amber-300/25 bg-emerald-950/60 p-4"><p className="text-sm text-slate-300">{k}</p><p className="text-2xl font-bold text-amber-200">{n}</p></div>
      ))}
    </div>
    <h2 className="mb-3 text-lg font-bold">Bookings</h2>
    <BookingList items={bookings} asManager notify={notify} load={load} />
    <div className="mb-3 mt-8 flex items-center justify-between"><h2 className="text-lg font-bold">Venues and rates</h2><button className={gold} onClick={() => setModal('venue')}>Add venue</button></div>
    {venues.map((v) => (
      <form key={v.id + v.price_pkr + v.per_head_pkr} className="mb-2 grid items-end gap-2 rounded-xl border border-white/10 p-3 sm:grid-cols-5"
        onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); saveVenue(v.id, { price_pkr: Number(f.get('rent')), per_head_pkr: Number(f.get('head')) }); }}>
        <span className="self-center font-semibold">{v.name}</span>
        <label className="text-sm">Hall rent<input className={field} name="rent" type="number" min="1" required defaultValue={v.price_pkr} /></label>
        <label className="text-sm">Per guest<input className={field} name="head" type="number" min="0" required defaultValue={v.per_head_pkr} /></label>
        <select aria-label={`Status of ${v.name}`} className={field + ' [&>option]:bg-slate-900'} value={v.status} onChange={(e) => saveVenue(v.id, { status: e.target.value })}>
          {['available', 'maintenance', 'archived'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className={ghost}>Save rates</button>
      </form>
    ))}
  </>;

  return (
    <div className="min-h-screen bg-[#06080c] text-slate-100">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center gap-3 p-3">
          <img src="/logo.svg" alt="" className="h-11 w-11" />
          <h1 className="mr-auto font-serif text-2xl font-bold">PakVenue Admin</h1>
          {user && <button className={ghost} onClick={() => supabase.auth.signOut()}>Sign out</button>}
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">{body}</main>
      {modal === 'auth' && <AuthForm onClose={close} notify={notify} />}
      {modal === 'venue' && <VenueForm onClose={close} notify={notify} onDone={() => { close(); load(); }} />}
      <div aria-live="polite" className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">{toast && <p className="rounded-xl border border-amber-300/40 bg-[#0d1219] px-4 py-3">{toast}</p>}</div>
    </div>
  );
}
