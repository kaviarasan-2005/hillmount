import MediaImage from "../components/MediaImage";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Coffee, Loader2, MapPin, Sun, Sunset, Utensils, Waves } from "lucide-react";
import { useDayOutings } from "../services/dayOutings";
import { outingImage } from "./dayOuting";
import { groupTotal, guestCount, money } from "../utils/dayOutings";

const notes = [
  "Confirm child and infant age bands with the resort before booking.",
  "Swimming pool access, dress code, lifeguard availability and activity restrictions vary by property.",
  "Confirm transport, personal expenses, premium activities and taxes separately unless explicitly included.",
  "Advance reservation is recommended. Availability will be confirmed by our team.",
  "Final inclusions, cancellation terms and weather-related changes must be confirmed in writing.",
];

export default function DayOutingSingle() {
  const { slug } = useParams();
  const { outings, loading, error } = useDayOutings(slug);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [date, setDate] = useState("");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  if (loading) return <div role="status" aria-label="Loading day outing" className="flex justify-center items-center min-h-[60vh]"><Loader2 className="animate-spin text-[#1E88E5]" size={32} /></div>;
  const outing = outings[0];
  if (!outing) return <div className="max-w-2xl mx-auto px-5 py-24 text-center"><h1 className="text-2xl font-bold">{error ? "Unable to load this day outing" : "Day outing not found"}</h1><p className="mt-3 text-slate-500">{error || "This experience may no longer be available."}</p><Link to="/day-outing" className="inline-block mt-6 text-[#1E88E5]">Explore day outings →</Link></div>;
  const details = outing.dayOuting || {};
  const knownTotal = outing.price > 0 && (!children || details.childPrice != null) && (!infants || details.infantPrice != null);
  const total = knownTotal ? money(groupTotal(outing, adults, children, infants)) : "On request";
  const enquire = (event) => {
    event.preventDefault();
    const message = [
      `I'd like to enquire about ${outing.title}, ${outing.destination || "day outing"}.`,
      `Preferred date: ${date}`,
      `Guests: ${adults} adults, ${children} children, ${infants} infants.`,
      `Indicative group estimate: ${total}.`,
      outing.sample ? "This is a sample experience. Please suggest available resorts and confirm rates." : "Please confirm availability, age bands, inclusions and final pricing.",
    ].join("\n");
    window.open(`https://wa.me/919994666522?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };
  const rate = (value) => value == null ? "On request" : value === 0 ? "Complimentary*" : money(value);

  return <div className="bg-slate-50 min-h-screen pb-20 text-[#142b49]">
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-7">
      <Link to="/day-outing" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#1E88E5]"><ArrowLeft size={15} /> Back to Day Outings</Link>
      {error && <p role="status" className="mt-4 p-3 rounded-xl bg-amber-50 text-amber-800 text-sm">{error}</p>}
      <div className="relative overflow-hidden rounded-3xl mt-6 bg-[#123555]">
        <MediaImage src={outingImage(outing)} alt={outing.title} className={`w-full h-72 md:h-96 ${outing.sample ? "object-contain object-right p-8 opacity-40" : "object-cover"}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102d4b] via-[#102d4b]/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 md:p-10 text-white"><span className="inline-block text-xs rounded-full bg-white/20 backdrop-blur px-3 py-1 mb-3">{outing.sample ? "Sample experience" : details.experience || "Day outing"}</span><h1 className="text-3xl md:text-5xl font-extrabold">{outing.title}</h1><p className="flex items-center gap-1.5 text-sm text-blue-100 mt-3"><MapPin size={16} />{outing.destination || "Location to be confirmed"} <span className="mx-2">·</span> A day to reconnect</p></div>
      </div>
      <div className="grid lg:grid-cols-[1fr_370px] xl:grid-cols-[1fr_400px] gap-6 mt-8 items-start">
        <div className="space-y-6 min-w-0">
          <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8">
            <p className="text-[#1E88E5] text-xs font-bold tracking-widest uppercase mb-2">Enjoy every moment</p><h2 className="text-2xl font-extrabold">A refreshing escape</h2>
            <p className="text-slate-500 text-sm leading-relaxed mt-4">{outing.tourInfo || "Spend the day relaxing, sharing a meal and enjoying time together. Plan a family break, a team outing or an outdoor adventure to suit your group."}</p>
            <div className="flex flex-wrap gap-3 mt-5">{[[Sun, "Day-use access"], [Waves, details.pool == null ? "Pool: confirm access" : details.pool ? "Swimming pool" : "Outdoor experiences"], [Utensils, details.meals == null ? "Meals: confirm inclusions" : details.meals ? "Meals included" : "Meals available separately"]].map(([Icon, label]) => <span key={label} className="inline-flex gap-2 items-center text-xs bg-blue-50 text-[#175384] px-3 py-2 rounded-full"><Icon size={15} />{label}</span>)}</div>
          </section>

          <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8"><h2 className="text-2xl font-extrabold">Day outing schedule</h2><p className="text-slate-500 text-sm mt-3 mb-6">{outing.sample ? "Sample timings — please reconfirm before booking." : "Please reconfirm timings before booking."}</p><div className="grid sm:grid-cols-2 gap-4">{[[Sun, "Start time / Check-in", details.checkIn], [Sunset, "End time / Check-out", details.checkOut], [Utensils, "Lunch", details.lunch], [Coffee, "Hi-Tea", details.hiTea]].map(([Icon, label, time]) => <div key={label} className="bg-slate-50 rounded-2xl p-5"><p className="flex items-center gap-2 text-sm text-slate-500"><Icon size={18} className="text-[#1E88E5]" />{label}</p><p className="font-extrabold text-lg mt-3">{time || "To be confirmed"}</p></div>)}</div></section>

          {outing.highlights?.length > 0 && <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8"><h2 className="text-2xl font-extrabold mb-5">Activities & experiences</h2><div className="flex flex-wrap gap-2">{outing.highlights.map((activity, index) => <span key={index} className="bg-blue-50 rounded-xl text-[#175384] text-sm px-4 py-2">{activity}</span>)}</div></section>}
          <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8"><h2 className="text-2xl font-extrabold mb-6">What's included</h2>{outing.inclusions?.length ? <ul className="space-y-4">{outing.inclusions.map((item, index) => <li key={index} className="flex gap-3 text-sm text-slate-600 leading-relaxed"><Check size={18} className="shrink-0 text-[#1E88E5] mt-0.5" />{item}</li>)}</ul> : <p className="text-sm text-slate-500">Our team will confirm resort inclusions with your enquiry.</p>}{outing.sample && <p className="text-xs text-slate-400 mt-6">All inclusions are illustrative and must be confirmed with the resort.</p>}</section>
          {outing.exclusions?.length > 0 && <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8"><h2 className="text-2xl font-extrabold mb-5">What's excluded</h2><ul className="list-disc pl-5 space-y-3 text-sm text-slate-600">{outing.exclusions.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
          <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8"><h2 className="text-2xl font-extrabold mb-6">Special notes</h2>{outing.sample && <p className="text-sm bg-blue-50 text-[#175384] rounded-xl p-4 mb-5">Resort names, locations, images, amenities, rates and timings are illustrative demonstration content.</p>}<ul className="list-disc pl-5 space-y-4 text-sm text-slate-600 leading-relaxed">{notes.map((note) => <li key={note}>{note}</li>)}</ul>{outing.needToKnow && <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line mt-5">{outing.needToKnow}</p>}</section>
        </div>

        <form onSubmit={enquire} className="bg-white border border-slate-200 rounded-3xl p-6 md:p-7 lg:sticky lg:top-24 shadow-sm">
          <span className="inline-block rounded-full bg-blue-50 text-[#175384] text-[10px] font-extrabold tracking-widest uppercase px-3 py-2">Indicative day outing rates</span><h2 className="text-2xl md:text-3xl font-extrabold mt-5">Plan your day out</h2><p className="text-slate-500 text-sm mt-2">{outing.sample ? "Sample per-person rates" : "Per-person rates · subject to confirmation"}</p>
          <dl className="mt-5 divide-y divide-slate-200">{[["Adult cost", outing.price > 0 ? money(outing.price) : "On request"], ["Child cost", rate(details.childPrice)], ["Infant cost", rate(details.infantPrice)]].map(([label, value]) => <div key={label} className="flex justify-between items-center gap-2 py-5"><dt className="text-sm">{label}</dt><dd className="text-xl font-extrabold text-[#175384] text-right">{value}</dd></div>)}</dl>
          <div className="grid grid-cols-3 gap-3 mt-5">{[["Adults", adults, setAdults, 1], ["Children", children, setChildren, 0], ["Infants", infants, setInfants, 0]].map(([label, value, setter, min]) => <label key={label} className="block text-xs font-bold">{label}<input type="number" min={min} max="999" required value={value} onChange={(event) => setter(guestCount(event.target.value, min))} className="mt-2 w-full min-w-0 border border-slate-200 rounded-xl p-3 text-base font-normal outline-none focus:border-[#1E88E5] focus:ring-2 focus:ring-blue-50" /></label>)}</div>
          <label className="block mt-6 text-sm font-bold"><span className="flex gap-2 items-center"><CalendarDays size={16} className="text-[#1E88E5]" />Preferred outing date</span><input type="date" required min={today} value={date} onChange={(event) => setDate(event.target.value)} className="mt-3 w-full min-w-0 border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-[#1E88E5]" /></label>
          <div aria-live="polite" className="rounded-2xl bg-blue-50 mt-6 p-5"><p className="text-sm">Estimated group total</p><p className="text-3xl font-extrabold text-[#175384] mt-2">{total}</p><p className="text-xs text-slate-500 mt-3 leading-relaxed">{details.pricingNote || "Estimate only - final pricing will be confirmed by our team"}</p></div>
          <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">{details.agePolicy || "Child and infant age bands and complimentary access must be confirmed with the resort."}</p>
          <button type="submit" className="w-full flex items-center justify-center gap-2 bg-[#1E88E5] hover:bg-[#175384] text-white text-sm font-extrabold rounded-xl py-4 mt-6">Enquire on WhatsApp <ArrowUpRight size={18} /></button>
        </form>
      </div>
    </div>
  </div>;
}
