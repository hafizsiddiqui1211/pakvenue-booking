import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { Field, Modal, gold, pkr, today } from './ui';

const values = (e) => Object.fromEntries(new FormData(e.currentTarget));

export function AuthForm({ onClose, notify }) {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const { email, password, full_name } = values(e);
    setBusy(true);
    const { data, error } = signup
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return notify(error.message);
    notify(signup && !data.session ? 'Check your email to confirm your account.' : 'Signed in.');
    onClose();
  };
  return (
    <Modal title={signup ? 'Create account' : 'Sign in'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        {signup && <Field label="Full name" name="full_name" required />}
        <Field label="Email" name="email" type="email" required />
        <Field label="Password" name="password" type="password" minLength={6} required />
        <button className={gold + ' w-full'} disabled={busy}>{signup ? 'Sign up' : 'Sign in'}</button>
      </form>
      <button className="mt-3 min-h-[44px] text-sm text-amber-200 underline" onClick={() => setSignup(!signup)}>{signup ? 'I already have an account' : 'Create a new account'}</button>
    </Modal>
  );
}

export function BookingForm({ venue, onClose, notify, onDone }) {
  const [taken, setTaken] = useState([]);
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('day');
  const [busy, setBusy] = useState(false);
  const [guests, setGuests] = useState('');
  useEffect(() => {
    supabase.rpc('taken_slots', { p_venue: venue.id }).then(({ data, error }) => error ? notify(error.message) : setTaken(data));
  }, [venue.id]);
  const isTaken = (s) => taken.some((t) => t.event_date === date && t.slot === s);
  const submit = async (e) => {
    e.preventDefault();
    const f = values(e);
    setBusy(true);
    const { error } = await supabase.rpc('create_booking', { p_venue: venue.id, p_date: date, p_slot: slot, p_guests: Number(f.guests), p_event_type: f.event_type, p_name: f.name, p_phone: f.phone });
    setBusy(false);
    if (error) return notify(error.message);
    notify('Booking request sent. Upload payment proof under My bookings.');
    onDone();
  };
  return (
    <Modal title={`Book ${venue.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Event date" type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} required />
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Slot">
          {['day', 'night'].map((s) => (
            <button type="button" role="radio" aria-checked={slot === s} key={s} disabled={isTaken(s)} onClick={() => setSlot(s)}
              className={`min-h-[44px] rounded-xl border capitalize disabled:line-through disabled:opacity-40 ${slot === s ? 'border-amber-300 bg-amber-300/15' : 'border-white/15'}`}>{s}{isTaken(s) ? ' (booked)' : ''}</button>
          ))}
        </div>
        <Field label={`Guests (max ${venue.capacity})`} name="guests" type="number" min="1" max={venue.capacity} value={guests} onChange={(e) => setGuests(e.target.value)} required />
        <Field label="Event type" name="event_type" placeholder="Wedding, Mehndi, Corporate" required />
        <Field label="Contact name" name="name" required />
        <Field label="Phone" name="phone" type="tel" pattern="\+?[0-9 \-]{10,15}" placeholder="0300 1234567" required />
        <p className="text-amber-200" aria-live="polite">Hall rent {pkr(venue.price_pkr)} + {Number(guests) || 0} guests × {pkr(venue.per_head_pkr)}<br />Total: <b className="text-xl">{pkr(venue.price_pkr + venue.per_head_pkr * (Number(guests) || 0))}</b></p>
        <button className={gold + ' w-full'} disabled={busy || !date || isTaken(slot)}>Request booking</button>
      </form>
    </Modal>
  );
}

export function VenueForm({ onClose, notify, onDone }) {
  const submit = async (e) => {
    e.preventDefault();
    const f = values(e);
    const { error } = await supabase.from('venues').insert({ ...f, capacity: Number(f.capacity), price_pkr: Number(f.price_pkr), per_head_pkr: Number(f.per_head_pkr), image_url: f.image_url || null });
    if (error) return notify(error.message);
    notify('Venue added.');
    onDone();
  };
  return (
    <Modal title="Add venue" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        {['name', 'category', 'city', 'area'].map((n) => <Field key={n} label={n[0].toUpperCase() + n.slice(1)} name={n} required />)}
        <Field label="Capacity" name="capacity" type="number" min="1" required />
        <Field label="Hall rent per slot (PKR)" name="price_pkr" type="number" min="1" required />
        <Field label="Per guest rate (PKR)" name="per_head_pkr" type="number" min="0" required />
        <Field label="Image URL (optional)" name="image_url" type="url" />
        <Field label="Description" name="description" as="textarea" rows={3} required />
        <button className={gold + ' w-full'}>Save venue</button>
      </form>
    </Modal>
  );
}
