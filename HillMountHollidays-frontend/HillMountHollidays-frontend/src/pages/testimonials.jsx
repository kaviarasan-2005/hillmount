import { Link } from "react-router-dom";
import { Loader2, Quote, Star } from "lucide-react";
import useReviews from "../hooks/useReviews";
import { ReviewCard } from "../components/ReviewsSection";

export default function Testimonials() {
  const { reviews, loading, error, retry } = useReviews();
  const rating = reviews.length ? (reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length).toFixed(1) : null;
  return <div className="bg-slate-50 min-h-screen pb-16">
    <div className="bg-[#16324f] px-5 py-16 text-center text-white">
      <Quote className="mx-auto mb-4 text-sky-300" size={36} />
      <p className="uppercase tracking-[0.2em] text-xs text-sky-200 mb-3">Our travellers' experiences</p>
      <h1 className="text-3xl md:text-5xl font-bold mb-4">Journeys worth sharing</h1>
      <p className="max-w-xl mx-auto text-blue-100">Stories and memories shared by guests who travelled with HillMount Holidays.</p>
      {rating && <div className="inline-flex items-center gap-2 mt-6 rounded-full bg-white/10 px-5 py-2 text-sm"><Star className="fill-amber-400 text-amber-400" size={18} /> {rating} / 5 · {reviews.length} traveller reviews</div>}
      <div className="mt-6"><Link to="/customer-testimonial" className="inline-block rounded-full bg-[#1E88E5] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#084298]">Share your experience</Link></div>
    </div>
    <div className="max-w-7xl mx-auto px-5 py-12">
      {loading ? <div className="flex justify-center py-16"><Loader2 aria-label="Loading testimonials" className="animate-spin text-[#1E88E5]" size={32} /></div>
        : error ? <div role="alert" className="text-center rounded-2xl bg-white p-12"><p>{error}</p><button className="text-[#1E88E5] underline mt-3" onClick={retry}>Retry</button></div>
        : reviews.length ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{reviews.map((review) => <ReviewCard key={review._id} review={review} />)}</div>
        : <div className="rounded-2xl bg-white border border-gray-100 text-center p-12"><Quote className="mx-auto mb-4 text-sky-300" size={32} /><h2 className="text-xl font-bold mb-2">Travel stories are on their way</h2><p className="text-gray-500">Published guest testimonials will appear here.</p><Link className="inline-block mt-5 text-[#1E88E5] font-semibold" to="/india-tours">Explore our holidays →</Link></div>}
    </div>
  </div>;
}
