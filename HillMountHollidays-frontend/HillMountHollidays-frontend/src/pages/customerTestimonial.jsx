import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Upload, CheckCircle, Loader2, X } from "lucide-react";
import { API } from "../components/adminComponents/apiHelper";
import { REVIEW_CATEGORIES } from "../data/reviewCategories";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// "2026-05" → "May, 2026" (the format testimonials are displayed in)
const monthLabel = (value) => {
  const [year, month] = String(value).split("-");
  return year && month ? `${MONTHS[Number(month) - 1]}, ${year}` : "";
};
const thisMonth = () => new Date().toISOString().slice(0, 7);

const EMPTY = { reviewer: "", destination: "", category: REVIEW_CATEGORIES[0], month: thisMonth(), rating: 5, text: "", website: "" };
const fieldCls = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[#1E88E5] focus:ring-2 focus:ring-blue-100";
const labelCls = "mb-1.5 block text-xs font-bold text-[#142b49]";

export default function CustomerTestimonial() {
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [status, setStatus] = useState({ sending: false, error: "", done: "" });
  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const choosePhoto = (file) => {
    if (!file) return;
    if (!/image\/(jpeg|png|webp)/.test(file.type)) return setStatus((s) => ({ ...s, error: "Please choose a JPG, PNG or WebP photo." }));
    if (file.size > 5 * 1024 * 1024) return setStatus((s) => ({ ...s, error: "Photo must be 5 MB or smaller." }));
    setStatus((s) => ({ ...s, error: "" }));
    setPhoto({ file, preview: URL.createObjectURL(file) });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (form.text.trim().length < 20) return setStatus({ sending: false, error: "Please write at least 20 characters about your trip.", done: "" });
    setStatus({ sending: true, error: "", done: "" });
    const body = new FormData();
    body.append("reviewer", form.reviewer);
    body.append("destination", form.destination);
    body.append("category", form.category);
    body.append("date", monthLabel(form.month));
    body.append("rating", String(form.rating));
    body.append("text", form.text);
    body.append("website", form.website);
    if (photo) body.append("image", photo.file);
    try {
      const response = await fetch(`${API}/api/reviews/public`, { method: "POST", body });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.message || "Could not send your testimonial. Please try again.");
      setStatus({ sending: false, error: "", done: result.message || "Thank you for sharing your experience!" });
      setForm(EMPTY);
      setPhoto(null);
    } catch (error) {
      setStatus({ sending: false, error: error.message, done: "" });
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20 text-[#142b49]">
      <div className="bg-[#123555]">
        <div className="max-w-3xl mx-auto px-5 py-16 md:py-20 text-center">
          <p className="text-blue-200 text-xs font-bold uppercase tracking-[0.25em] mb-4">Travelled with us?</p>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">Share Your Experience</h1>
          <p className="text-blue-100 mt-4 leading-relaxed">Tell other travellers about your journey with HillMount Holidays. Your testimonial appears on our Testimonials page as soon as you submit it.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-8">
        {status.done ? (
          <div className="rounded-2xl border border-green-200 bg-white p-10 text-center shadow-lg shadow-blue-900/5">
            <CheckCircle size={44} className="mx-auto text-green-500" />
            <h2 className="mt-4 text-xl font-extrabold">Thank you!</h2>
            <p className="mt-2 text-sm text-slate-600">{status.done}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={() => setStatus({ sending: false, error: "", done: "" })} className="rounded-full border border-[#1E88E5] px-5 py-2 text-sm font-bold text-[#1E88E5] hover:bg-blue-50">Write another</button>
              <Link to="/testimonials" className="rounded-full bg-[#1E88E5] px-5 py-2 text-sm font-bold text-white hover:bg-[#175384]">Read testimonials</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="rounded-2xl border border-blue-100 bg-white p-6 md:p-9 shadow-lg shadow-blue-900/5 space-y-5">
            {/* Honeypot — hidden from people, bots fill it in */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} /></label>
            </div>

            <div>
              <p className={labelCls}>Your rating *</p>
              <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button key={value} type="button" role="radio" aria-checked={form.rating === value} aria-label={`${value} star${value > 1 ? "s" : ""}`} onClick={() => set("rating", value)} className="p-0.5 cursor-pointer">
                    <Star size={30} className={value <= form.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block"><span className={labelCls}>Your name *</span><input required maxLength={80} className={fieldCls} value={form.reviewer} onChange={(e) => set("reviewer", e.target.value)} placeholder="e.g. Priya Raman" /></label>
              <label className="block"><span className={labelCls}>Destination *</span><input required maxLength={80} className={fieldCls} value={form.destination} onChange={(e) => set("destination", e.target.value)} placeholder="e.g. Kashmir, Europe, Bali" /></label>
              <label className="block"><span className={labelCls}>Tour type *</span>
                <select className={fieldCls} value={form.category} onChange={(e) => set("category", e.target.value)}>
                  {REVIEW_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              <label className="block"><span className={labelCls}>Month of travel *</span><input required type="month" max={thisMonth()} className={fieldCls} value={form.month} onChange={(e) => set("month", e.target.value)} /></label>
            </div>

            <label className="block">
              <span className={labelCls}>Your testimonial *</span>
              <textarea required minLength={20} maxLength={2000} rows={6} className={fieldCls} value={form.text} onChange={(e) => set("text", e.target.value)} placeholder="What did you enjoy most? How was the planning, the stays and our team?" />
              <span className="mt-1 block text-right text-[11px] text-slate-400">{form.text.length}/2000</span>
            </label>

            <div>
              <p className={labelCls}>Trip photo (optional)</p>
              {photo ? (
                <div className="relative inline-block">
                  <img src={photo.preview} alt="Selected trip" className="h-28 w-40 rounded-xl object-cover" />
                  <button type="button" aria-label="Remove photo" onClick={() => setPhoto(null)} className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow cursor-pointer"><X size={14} /></button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 px-4 py-4 text-sm text-slate-500 hover:border-[#1E88E5]">
                  <Upload size={18} className="text-[#1E88E5]" /> Upload a JPG, PNG or WebP (max 5 MB)
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => choosePhoto(e.target.files?.[0])} />
                </label>
              )}
            </div>

            {status.error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{status.error}</p>}

            <button disabled={status.sending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E88E5] py-3.5 text-sm font-bold text-white transition hover:bg-[#175384] disabled:opacity-60 cursor-pointer">
              {status.sending ? <><Loader2 size={17} className="animate-spin" /> Sending…</> : "Submit Testimonial"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
