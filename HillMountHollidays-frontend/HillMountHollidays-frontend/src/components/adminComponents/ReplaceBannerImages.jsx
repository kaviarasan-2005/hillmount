import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API, authHeaders, safeFetch } from './apiHelper';

export default function ReplaceBannerImages({ banner, onSaved }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(null);
  const [desktop, setDesktop] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState(banner.title);
  const [tagline, setTagline] = useState(banner.tagline || '');
  const [description, setDescription] = useState(banner.description || '');
  const [order, setOrder] = useState(banner.order || 0);
  const save = async () => {
    if (!title.trim()) return setError('A banner title is required.');
    setSaving(true);
    setError('');
    try {
      const body = new FormData();
      body.append('title', title.trim());
      body.append('tagline', tagline);
      body.append('description', description);
      body.append('order', order);
      if (mobile) body.append('mobileImage', mobile);
      if (desktop) body.append('desktopImage', desktop);
      const response = await safeFetch(`${API}/api/ad-banners/${banner._id}`, { method: 'PUT', headers: authHeaders(), body }, navigate);
      if (!response) return;
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Unable to replace banner images.');
      onSaved(result.data);
      setOpen(false);
      setMobile(null);
      setDesktop(null);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };
  return <div className="border-t border-gray-100 px-4 py-3">
    <button type="button" onClick={() => setOpen((value) => !value)} className="text-xs font-bold text-[#1E88E5]">{open ? 'Close banner editor' : 'Edit banner content and images'}</button>
    {open && <div className="mt-3 space-y-3">
      <p className="text-xs text-gray-500">Replace either image or both. The other image is kept.</p>
      <label className="block text-xs text-gray-600">Heading<input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded border p-2 text-sm" /></label>
      {banner.placement && banner.placement !== 'promotion' && <>
        <label className="block text-xs text-gray-600">Tagline<input value={tagline} onChange={(e) => setTagline(e.target.value)} className="mt-1 w-full rounded border p-2 text-sm" /></label>
        <label className="block text-xs text-gray-600">Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded border p-2 text-sm" /></label>
        <label className="block text-xs text-gray-600">Display order<input type="number" value={order} onChange={(e) => setOrder(e.target.value)} className="mt-1 w-full rounded border p-2 text-sm" /></label>
      </>}
      <label className="block text-xs text-gray-600">Mobile banner<input aria-label={`Replace ${banner.title} mobile banner`} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={(event) => setMobile(event.target.files[0] || null)} className="block mt-1 w-full text-xs" /></label>
      <label className="block text-xs text-gray-600">Desktop banner<input aria-label={`Replace ${banner.title} desktop banner`} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={(event) => setDesktop(event.target.files[0] || null)} className="block mt-1 w-full text-xs" /></label>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      <button type="button" onClick={save} disabled={saving} className="rounded-lg bg-[#1E88E5] text-white px-3 py-2 text-xs font-bold disabled:opacity-50">{saving ? 'Saving…' : 'Save replacement images'}</button>
    </div>}
  </div>;
}
