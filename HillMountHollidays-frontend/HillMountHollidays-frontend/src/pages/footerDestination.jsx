import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2, Phone } from "lucide-react";
import { API } from "../components/adminComponents/apiHelper";
import EnquiryModal from "../components/EnquiryModal";
import { mediaUrl } from "../utils/media";

const isHtml = (text) => /<[a-z][\s\S]*>/i.test(text || "");

/* Footer destination page (/destinations/:slug): only the image and description written in
   Admin → Footer Links — no package list or filters. */
export default function FooterDestination() {
  const { slug } = useParams();
  const [state, setState] = useState({ link: null, loading: true, missing: false });
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setState({ link: null, loading: true, missing: false });
    fetch(`${API}/api/footer-links/slug/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        setState({ link: response.ok && result.success ? result.data : null, loading: false, missing: !(response.ok && result.success) });
      })
      .catch((error) => { if (error.name !== "AbortError") setState({ link: null, loading: false, missing: true }); });
    return () => controller.abort();
  }, [slug]);

  if (state.loading) return <div role="status" aria-label="Loading destination" className="flex justify-center py-32"><Loader2 className="animate-spin text-[#1E88E5]" /></div>;
  if (state.missing) return <div className="max-w-3xl mx-auto px-5 py-24 text-center"><h1 className="text-2xl font-bold text-[#142b49]">Destination not found</h1><Link to="/explore-destinations" className="text-[#1E88E5] inline-block mt-5">Explore all destinations</Link></div>;

  const { link } = state;
  return (
    <div className="bg-slate-50 min-h-screen pb-20 text-[#142b49]">
      {/* Banner: admin image, or the plain site banner when no image is uploaded yet */}
      <div className="relative isolate overflow-hidden bg-[#123555]">
        {link.image && <img src={mediaUrl(link.image)} alt={link.label} className="absolute inset-0 -z-20 h-full w-full object-cover" />}
        <div className={`absolute inset-0 -z-10 ${link.image ? "bg-gradient-to-t from-black/75 via-black/35 to-black/10" : "bg-gradient-to-r from-[#102d4b]/95 to-[#102d4b]/35"}`} />
        <div className={`max-w-5xl mx-auto px-5 ${link.image ? "pt-24 pb-14 md:pt-32 md:pb-16" : "pt-12 pb-14 md:pt-16 md:pb-16"}`}>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-blue-200">{link.heading}</p>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white">{link.label}</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-6 -mt-6 relative">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 md:p-10 shadow-lg shadow-blue-900/5">
          {link.description ? (isHtml(link.description)
            ? <div className="prose-content text-[15px] leading-7 text-slate-700 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#175384] [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#175384] [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_a]:text-[#1E88E5] [&_a]:underline [&_img]:max-w-full [&_img]:rounded-xl" dangerouslySetInnerHTML={{ __html: link.description }} />
            : <p className="whitespace-pre-line text-[15px] leading-7 text-slate-700">{link.description}</p>)
            : <p className="text-[15px] leading-7 text-slate-500">Details about {link.label.replace(/\s*(Tour Packages|Packages|Tourism)$/i, "")} are coming soon. Speak to our travel experts to plan your trip.</p>}

          <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
            <button type="button" onClick={() => setEnquiryOpen(true)} className="rounded-full bg-[#1E88E5] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#084298] cursor-pointer">Plan this trip</button>
            <a href="tel:04224366522" className="inline-flex items-center gap-2 rounded-full border border-[#1E88E5] px-6 py-2.5 text-sm font-bold text-[#1E88E5] hover:bg-blue-50"><Phone size={15} /> 0422 43 66522</a>
          </div>
        </article>
      </div>

      <EnquiryModal isOpen={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </div>
  );
}
