import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ExternalLink, Loader2 } from 'lucide-react';
import { API, authJsonHeaders, safeFetch } from './apiHelper';
import RichTextEditor from './RichTextEditor';

export default function ServicePageManager({ service }) {
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoaded(false);
    setError('');
    fetch(`${API}/api/services/${service.slug}`, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Unable to load service content.');
        setContent(result.data?.content || '');
        setLoaded(true);
      })
      .catch((err) => { if (err.name !== 'AbortError') setError('Unable to load service content. Please retry.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [service.slug, retry]);

  const save = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess(false);
    setSaving(true);
    try {
      const response = await safeFetch(`${API}/api/services/${service.slug}`, {
        method: 'PUT', headers: authJsonHeaders(), body: JSON.stringify({ content }),
      }, navigate);
      if (!response) return;
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Save failed.');
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Unable to save. Please retry.');
    } finally {
      setSaving(false);
    }
  };

  return <div>
    <div className="flex flex-wrap justify-between gap-4 mb-6">
      <div><p className="text-xs text-[#1E88E5] font-bold uppercase tracking-wider mb-1">Services</p><h2 className="text-xl font-semibold text-gray-800">{service.label}</h2><p className="text-gray-500 text-sm mt-1">Write the content shown when visitors click {service.label} in the footer. Use the toolbar for bold text, italics, lists and links.</p></div>
      <Link to={`/services/${service.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex gap-2 items-center text-[#1E88E5] text-sm self-start">View page <ExternalLink size={14} /></Link>
    </div>
    {error && <p role="alert" className="rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm p-3 mb-4">{error}</p>}
    {success && <p role="status" className="rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm p-3 mb-4">{service.label} content saved.</p>}
    {loading ? <div role="status" aria-label="Loading service editor" className="flex justify-center py-16"><Loader2 className="animate-spin text-[#1E88E5]" /></div>
      : !loaded ? <button onClick={() => setRetry((value) => value + 1)} className="text-[#1E88E5] underline text-sm">Retry</button>
      : <form onSubmit={save}>
        <RichTextEditor value={content} onChange={(value) => { setContent(value); setSuccess(false); }} placeholder={`Write about ${service.label.toLowerCase()} services…`} minHeight={420} />
        <button disabled={saving} className="mt-4 inline-flex items-center gap-2 bg-[#1E88E5] hover:bg-[#175384] text-white rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60">{saving && <Loader2 size={15} className="animate-spin" />}{saving ? 'Saving…' : `Save ${service.label}`}</button>
      </form>}
  </div>;
}
