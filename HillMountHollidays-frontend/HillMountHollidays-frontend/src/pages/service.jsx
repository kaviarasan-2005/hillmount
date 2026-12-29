import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2, Phone } from 'lucide-react';
import { SERVICES } from '../data/services';
import { API } from '../components/adminComponents/apiHelper';
import { formatServiceHtml } from '../utils/serviceContent';

export default function ServicePage() {
  const { slug } = useParams();
  const service = SERVICES.find((item) => item.slug === slug);
  const [state, setState] = useState({ content: '', loading: true, error: '' });
  useEffect(() => {
    if (!service) return;
    const controller = new AbortController();
    setState({ content: '', loading: true, error: '' });
    fetch(`${API}/api/services/${slug}`, { signal: controller.signal }).then(async (response) => {
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error('Unable to load this service.');
      setState({ content: result.data?.content || '', loading: false, error: '' });
    }).catch((err) => {
      if (err.name !== 'AbortError') setState({ content: '', loading: false, error: 'We could not load the service details. Please contact our team for assistance.' });
    });
    return () => controller.abort();
  }, [slug, service]);

  if (!service) return <div className="text-center py-24"><h1 className="text-2xl font-bold">Service not found</h1><Link to="/" className="text-[#1E88E5] inline-block mt-5">Back to Home</Link></div>;
  return <div className="bg-slate-50 min-h-[65vh] pb-16">
    <div className="bg-[#123555] text-white"><div className="max-w-7xl mx-auto px-5 py-12 md:py-16"><nav className="text-xs text-blue-200 mb-6"><Link to="/" className="hover:underline">Home</Link><span className="mx-2">/</span>Services<span className="mx-2">/</span>{service.label}</nav><p className="text-xs uppercase tracking-widest text-blue-200 mb-3">HillMount Holidays services</p><h1 className="text-4xl md:text-5xl font-extrabold">{service.label}</h1><a href="tel:04224366522" className="inline-flex items-center gap-2 text-sm text-blue-100 mt-6"><Phone size={17} /> Speak to our team · 0422 43 66522</a></div></div>
    <div className="max-w-7xl mx-auto px-5 py-8 grid md:grid-cols-[220px_1fr] gap-6 items-start">
      <aside className="rounded-2xl bg-white border border-slate-200 p-4 md:sticky md:top-24"><h2 className="font-bold text-[#142b49] px-3 mb-3">Services</h2><nav aria-label="Services" className="space-y-1">{SERVICES.map((item) => <Link key={item.slug} to={`/services/${item.slug}`} aria-current={slug === item.slug ? 'page' : undefined} className={`block rounded-lg px-3 py-2 text-sm ${slug === item.slug ? 'bg-blue-50 text-[#1E88E5] font-bold' : 'text-slate-600 hover:bg-slate-50'}`}>{item.label}</Link>)}</nav></aside>
      <article className="bg-white rounded-2xl border border-slate-200 p-6 md:p-10 lg:px-14 min-w-0">
        {state.loading ? <div role="status" aria-label="Loading service details" className="flex justify-center py-16"><Loader2 className="text-[#1E88E5] animate-spin" /></div>
          : state.error ? <p role="status" className="text-sm text-slate-500">{state.error}</p>
          : state.content ? <div className="service-content prose-content text-[15px] text-slate-700 leading-7 break-words [&_h1]:text-center [&_h1]:text-2xl md:[&_h1]:text-[32px] [&_h1]:leading-tight [&_h1]:font-extrabold [&_h1]:text-[#16324f] [&_h1]:mb-8 [&_h1]:pb-6 [&_h1]:border-b [&_h1]:border-slate-100 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#175384] [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#175384] [&_h3]:mt-8 [&_h3]:mb-3 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-5 [&_ol]:space-y-1.5 [&_a]:text-blue-600 [&_a]:underline [&_img]:max-w-full [&_img]:rounded-xl" dangerouslySetInnerHTML={{ __html: formatServiceHtml(state.content) }} />
          : <p className="text-sm text-slate-500">Please contact our team for information about our {service.label.toLowerCase()} services.</p>}
      </article>
    </div>
  </div>;
}
