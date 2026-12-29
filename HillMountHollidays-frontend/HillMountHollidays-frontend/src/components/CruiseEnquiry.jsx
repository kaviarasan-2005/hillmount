import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { API } from './adminComponents/apiHelper';
import { CABINS, cruiseMessage, cruiseMonth } from '../utils/cruises';
import { SOCIAL_LINKS } from '../data/socialLinks';
import TourSelect from './TourSelect';

export default function CruiseEnquiry({ cruise, onClose }) {
  const dialog = useRef(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', travellers: 2, preferredMonth: '', cabin: 'Not sure', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const set = (key, value) => { setForm((previous) => ({ ...previous, [key]: value })); setCopied(false); };
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current.showModal();
    return () => { document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true); setError('');
    try {
      const response = await fetch(`${API || ''}/api/cruise-enquiries`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, cruiseId: cruise._id }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Unable to save your enquiry. Please try again.');
      setMessage(cruiseMessage(cruise, form));
    } catch (err) { setError(err.message || 'Unable to save your enquiry. Please try again.'); }
    finally { setSaving(false); }
  }
  const input = 'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400';
  return <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }} aria-labelledby="cruise-enquiry-title" className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-3xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-white p-5 sm:p-8 text-slate-800 shadow-2xl backdrop:bg-slate-950/65">
    <div className="flex items-start justify-between gap-4">
      <h2 id="cruise-enquiry-title" className="text-3xl font-bold">Cruise Enquiry</h2>
      <button type="button" aria-label="Close enquiry" disabled={saving} onClick={onClose} className="rounded-xl bg-slate-100 p-2 disabled:opacity-50"><X /></button>
    </div>
    <p className="mt-4 mb-6 text-slate-500">{cruise.title} · {cruise.cruise?.company || 'To be confirmed'} · {cruiseMonth(cruise.cruise?.departureMonth)}</p>
    <form onSubmit={submit} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <fieldset disabled={saving || Boolean(message)} className="contents">
        <label className="font-semibold">Your name *<input autoFocus required maxLength={120} autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Full name" className={input} /></label>
        <label className="font-semibold">Phone / WhatsApp *<input required type="tel" autoComplete="tel" minLength={7} maxLength={30} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 …" className={input} /></label>
        <label className="font-semibold">Email<input type="email" autoComplete="email" maxLength={254} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" className={input} /></label>
        <label className="font-semibold">Travellers<input required type="number" min={1} max={100} step={1} value={form.travellers} onChange={(e) => set('travellers', e.target.value)} className={input} /></label>
        <label className="font-semibold">Preferred travel month<input type="month" value={form.preferredMonth} onChange={(e) => set('preferredMonth', e.target.value)} className={input} /><span className="text-xs font-normal text-slate-500">Leave blank for Flexible</span></label>
        <div className="font-semibold"><p className="mb-2">Cabin preference</p><TourSelect label="Cabin preference" value={form.cabin} onChange={(value) => set('cabin', value)} disabled={saving || Boolean(message)} options={CABINS.map((cabin) => ({ value: cabin, label: cabin }))} /></div>
        <label className="font-semibold sm:col-span-2">Notes<textarea rows={3} maxLength={2000} value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Preferred destinations, budget, special requirements…" className={input} /></label>
      </fieldset>
      {error && <p role="alert" className="sm:col-span-2 rounded-xl bg-red-50 p-3 text-red-700">{error}</p>}
      {!message && <><p className="sm:col-span-2 text-sm text-slate-500">Prepare your message, then open WhatsApp to send it to HillMount Holidays.</p><button disabled={saving} className="sm:col-span-2 rounded-xl bg-[#1E88E5] px-5 py-4 font-bold text-white hover:bg-blue-700 disabled:opacity-50">{saving ? 'Preparing…' : 'Prepare WhatsApp Enquiry'}</button></>}
    </form>
    {message && <div className="mt-5 space-y-4">
      <p role="status" className="text-sm text-green-700">Your enquiry is saved. Send the prepared message on WhatsApp to continue.</p>
      <pre className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 font-sans text-sm">{message}</pre>
      <div className="flex flex-wrap gap-3">
        <a href={`${SOCIAL_LINKS.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#1E88E5] px-5 py-3 font-bold text-white">Open WhatsApp</a>
        <button onClick={async () => { try { await navigator.clipboard.writeText(message); setCopied(true); } catch { setError('Please select and copy the message above.'); } }} className="rounded-xl border border-slate-300 px-5 py-3">{copied ? 'Copied' : 'Copy message'}</button>
        <button onClick={() => setMessage('')} className="px-3 py-3 text-blue-700">Edit details</button>
      </div>
    </div>}
  </dialog>;
}
