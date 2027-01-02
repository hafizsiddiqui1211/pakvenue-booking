import React from 'react';
import { motion } from 'framer-motion';
import { supabase } from './supabase';
import { gold, ghost, pkr, today } from './ui';

const tone = { pending: 'text-amber-300', confirmed: 'text-emerald-300', completed: 'text-sky-300', rejected: 'text-rose-300', cancelled: 'text-slate-400' };

export default function BookingList({ items, asManager, notify, load }) {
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
  return (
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
          {asManager && b.status === 'confirmed' && <>{b.event_date <= today() && <button className={gold} onClick={() => setStatus(b.id, 'completed')}>Complete</button>}<button className={ghost} onClick={() => setStatus(b.id, 'cancelled')}>Cancel</button></>}
        </motion.div>
      ))}
    </div>
  );
}
