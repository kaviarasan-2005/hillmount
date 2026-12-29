import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, Loader2, Upload, ExternalLink, Download, X } from "lucide-react";
import { API, authHeaders, authJsonHeaders, safeFetch } from "./apiHelper";
import RichTextEditor from "./RichTextEditor";
import MediaImage from "../MediaImage";
import { mediaUrl } from "../../utils/media";
import { FOOTER_SECTIONS } from "../../data/footerNavigation";
import { footerDestination } from "../../utils/footerLinks";
import { builtInFooterLinks } from "../../utils/footerSections";

const TABS = [
  { value: "india", label: "India Tour Packages" },
  { value: "world", label: "World Tour Packages" },
  { value: "tourism", label: "Tourism" },
];
const NEW_HEADING = "__new__";
const fieldCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1E88E5]";
const labelCls = "block text-xs font-semibold text-gray-600 mb-1";

const emptyForm = (tab, heading = "") => ({
  _id: "", tab, heading, newHeading: "", label: "", searchTerm: "", region: tab === "world" ? "world" : "india",
  description: "", order: 0, headingOrder: 0, active: true, image: "", file: null, preview: "", removeImage: false,
});

function LinkForm({ initial, headings, onCancel, onSaved, navigate }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));
  const tabHeadings = headings[form.tab] || [];
  const heading = form.heading === NEW_HEADING ? form.newHeading.trim() : form.heading;

  const pickFile = (file) => {
    if (!file) return;
    if (!/image\/(jpeg|png|webp)/.test(file.type)) return setError("Choose a JPG, PNG or WebP image.");
    if (file.size > 5 * 1024 * 1024) return setError("Image must be 5 MB or smaller.");
    setError("");
    setForm((previous) => ({ ...previous, file, preview: URL.createObjectURL(file), removeImage: false }));
  };

  const save = async (event) => {
    event.preventDefault();
    if (!heading) return setError("Choose a heading or type a new one.");
    if (!form.label.trim()) return setError("Link name is required.");
    setSaving(true);
    setError("");
    const body = new FormData();
    const fields = { tab: form.tab, heading, label: form.label.trim(), searchTerm: form.searchTerm.trim(), region: form.region, description: form.description, order: form.order, active: form.active };
    // Keep the column's position when adding to an existing heading.
    const existing = tabHeadings.find((item) => item.heading === heading);
    fields.headingOrder = existing ? existing.headingOrder : tabHeadings.length;
    Object.entries(fields).forEach(([key, value]) => body.append(key, String(value)));
    if (form.file) body.append("image", form.file);
    if (form.removeImage) body.append("removeImage", "true");
    const res = await safeFetch(form._id ? `${API}/api/footer-links/${form._id}` : `${API}/api/footer-links`, { method: form._id ? "PUT" : "POST", headers: authHeaders(), body }, navigate);
    setSaving(false);
    if (!res) return;
    const data = await res.json().catch(() => ({}));
    if (!data.success) return setError(data.message || "Could not save.");
    onSaved(data.data);
  };

  const shownImage = form.preview || (!form.removeImage && form.image ? mediaUrl(form.image) : "");

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5 bg-white border border-gray-200 rounded-xl p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-gray-800">{form._id ? "Edit footer link" : "New footer link"}</h2>
        <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>

      <fieldset>
        <legend className={labelCls}>Footer tab</legend>
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <label key={tab.value} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer ${form.tab === tab.value ? "border-[#1E88E5] bg-blue-50 text-[#084298] font-semibold" : "border-gray-200 text-gray-600"}`}>
              <input type="radio" name="tab" className="accent-[#1E88E5]" checked={form.tab === tab.value} onChange={() => setForm((previous) => ({ ...previous, tab: tab.value, heading: "", region: tab.value === "world" ? "world" : "india" }))} />
              {tab.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={labelCls}>Heading (column it appears under)</legend>
        <div className="grid sm:grid-cols-2 gap-2">
          {tabHeadings.map((item) => (
            <label key={item.heading} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer ${form.heading === item.heading ? "border-[#1E88E5] bg-blue-50 text-[#084298] font-semibold" : "border-gray-200 text-gray-600"}`}>
              <input type="radio" name="heading" className="accent-[#1E88E5]" checked={form.heading === item.heading} onChange={() => set("heading", item.heading)} />
              {item.heading}
            </label>
          ))}
          <label className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer ${form.heading === NEW_HEADING ? "border-[#1E88E5] bg-blue-50" : "border-dashed border-gray-300 text-gray-500"}`}>
            <input type="radio" name="heading" className="accent-[#1E88E5]" checked={form.heading === NEW_HEADING} onChange={() => set("heading", NEW_HEADING)} />
            + New heading
          </label>
        </div>
        {form.heading === NEW_HEADING && <input autoFocus className={`${fieldCls} mt-2`} value={form.newHeading} onChange={(e) => set("newHeading", e.target.value)} placeholder="e.g. North India" maxLength={60} />}
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block"><span className={labelCls}>Link name (sub-heading) *</span>
          <input className={fieldCls} value={form.label} onChange={(e) => set("label", e.target.value)} placeholder="e.g. Himachal Tour Packages" maxLength={80} />
        </label>
        <label className="block"><span className={labelCls}>Tour search word</span>
          <input className={fieldCls} value={form.searchTerm} onChange={(e) => set("searchTerm", e.target.value)} placeholder={form.label ? footerDestination(form.label) : "e.g. Himachal"} maxLength={60} />
          <span className="mt-1 block text-[11px] text-gray-400">Packages matching this word are listed below the description. Leave empty to use the link name.</span>
        </label>
        {form.tab === "tourism" && (
          <label className="block"><span className={labelCls}>Show tours from</span>
            <select className={fieldCls} value={form.region} onChange={(e) => set("region", e.target.value)}>
              <option value="india">India tours</option>
              <option value="world">World tours</option>
            </select>
          </label>
        )}
        <label className="block"><span className={labelCls}>Position in column</span>
          <input type="number" min="0" className={fieldCls} value={form.order} onChange={(e) => set("order", e.target.value)} />
        </label>
      </div>

      <div>
        <p className={labelCls}>Destination image</p>
        <div className="flex items-start gap-4">
          {shownImage ? (
            <div className="relative">
              <img src={shownImage} alt="" className="h-28 w-44 rounded-lg object-cover border border-gray-200" />
              <button type="button" aria-label="Remove image" onClick={() => setForm((previous) => ({ ...previous, file: null, preview: "", removeImage: Boolean(previous.image) }))} className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow"><X size={13} /></button>
            </div>
          ) : <div className="h-28 w-44 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400">No image</div>}
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:border-[#1E88E5]">
            <Upload size={15} /> {shownImage ? "Replace" : "Upload"} image
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
          </label>
        </div>
      </div>

      <div>
        <p className={labelCls}>Description</p>
        <RichTextEditor value={form.description} onChange={(value) => set("description", value)} placeholder="Write about this destination — best time to visit, highlights, why travel with us…" minHeight={180} />
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" className="accent-[#1E88E5] w-4 h-4" checked={form.active} onChange={(e) => set("active", e.target.checked)} />
        Show in footer
      </label>

      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="flex gap-3">
        <button disabled={saving} className="flex items-center gap-2 bg-[#1E88E5] hover:bg-[#084298] text-white font-semibold text-sm px-5 py-2 rounded-lg disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />} Save
        </button>
        <button type="button" onClick={onCancel} className="border border-gray-200 text-gray-600 text-sm px-5 py-2 rounded-lg hover:bg-gray-50">Cancel</button>
      </div>
    </form>
  );
}

export default function FooterLinkManager() {
  const navigate = useNavigate();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("india");
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    const res = await safeFetch(`${API}/api/footer-links/admin`, { headers: authHeaders() }, navigate);
    setLoading(false);
    if (!res) return;
    const data = await res.json().catch(() => ({}));
    if (data.success) setLinks(data.data);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  // Headings per tab, in column order.
  const headings = useMemo(() => {
    const result = {};
    for (const link of links) {
      const list = (result[link.tab] ||= []);
      if (!list.some((item) => item.heading === link.heading)) list.push({ heading: link.heading, headingOrder: link.headingOrder });
    }
    Object.values(result).forEach((list) => list.sort((a, b) => a.headingOrder - b.headingOrder));
    return result;
  }, [links]);

  const tabLinks = links.filter((link) => link.tab === tab);
  const columns = (headings[tab] || []).map((item) => ({ ...item, links: tabLinks.filter((link) => link.heading === item.heading) }));

  const importBuiltIn = async () => {
    setBusy("import");
    setMessage("");
    const res = await safeFetch(`${API}/api/footer-links/import`, { method: "POST", headers: authJsonHeaders(), body: JSON.stringify({ links: builtInFooterLinks(FOOTER_SECTIONS, footerDestination) }) }, navigate);
    setBusy("");
    if (!res) return;
    const data = await res.json().catch(() => ({}));
    if (data.success) { setLinks(data.data); setMessage(data.created ? `Imported ${data.created} links from the current footer.` : "All current footer links are already here."); }
  };

  const remove = async (link) => {
    if (!window.confirm(`Delete "${link.label}"? Its image and description will be removed.`)) return;
    setBusy(link._id);
    const res = await safeFetch(`${API}/api/footer-links/${link._id}`, { method: "DELETE", headers: authHeaders() }, navigate);
    setBusy("");
    if (!res) return;
    const data = await res.json().catch(() => ({}));
    if (data.success) setLinks((previous) => previous.filter((item) => item._id !== link._id));
  };

  const saved = (doc) => {
    setLinks((previous) => {
      const next = previous.some((item) => item._id === doc._id) ? previous.map((item) => item._id === doc._id ? doc : item) : [...previous, doc];
      return next.sort((a, b) => a.tab.localeCompare(b.tab) || a.headingOrder - b.headingOrder || a.order - b.order);
    });
    setTab(doc.tab);
    setForm(null);
  };

  if (form) return <LinkForm initial={form} headings={headings} onCancel={() => setForm(null)} onSaved={saved} navigate={navigate} />;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-bold text-gray-800">Footer Links</h2>
          <p className="text-xs text-gray-400 mt-0.5 max-w-xl">Headings and links in the footer's India, World and Tourism tabs. Each link opens a page with its image and description, followed by matching tour packages. A tab with no links here shows the website's built-in list.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={importBuiltIn} disabled={busy === "import"} className="flex items-center gap-2 border border-gray-200 text-gray-700 text-sm px-3 py-2 rounded-lg hover:border-[#1E88E5] disabled:opacity-60">
            {busy === "import" ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} Import current footer
          </button>
          <button onClick={() => setForm(emptyForm(tab))} className="flex items-center gap-2 bg-[#1E88E5] hover:bg-[#084298] text-white font-semibold text-sm px-4 py-2 rounded-lg">
            <Plus size={15} /> New link
          </button>
        </div>
      </div>

      {message && <p role="status" className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}

      <div className="flex flex-wrap gap-2 mb-5">
        {TABS.map((item) => (
          <button key={item.value} type="button" onClick={() => setTab(item.value)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${tab === item.value ? "bg-[#1E88E5] border-[#1E88E5] text-white" : "border-gray-200 text-gray-600 hover:border-[#1E88E5]"}`}>
            {item.label} ({links.filter((link) => link.tab === item.value).length})
          </button>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-[#1E88E5]" /></div>
        : !columns.length ? (
          <div className="text-center py-14 text-gray-400 border border-dashed border-gray-200 rounded-xl">
            <p className="text-sm">No links in this tab yet — the footer is showing its built-in list.</p>
            <p className="text-xs mt-1">Click <strong>Import current footer</strong> to start from it, or add a <strong>New link</strong>.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {columns.map((column) => (
              <section key={column.heading}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1E88E5]">{column.heading}</h3>
                  <button onClick={() => setForm(emptyForm(tab, column.heading))} className="text-xs text-[#084298] font-semibold hover:underline">+ Add link here</button>
                </div>
                <div className="space-y-2">
                  {column.links.map((link) => (
                    <div key={link._id} className="flex items-center gap-3 border border-gray-200 rounded-xl p-3">
                      <div className="w-14 h-11 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                        {link.image ? <MediaImage src={mediaUrl(link.image)} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">No img</div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-800 truncate">{link.label}</p>
                        <p className="text-[11px] text-gray-400 truncate">Search: {link.searchTerm || "—"} · {link.region === "world" ? "World tours" : "India tours"} · {link.description ? "Description added" : "No description yet"}</p>
                      </div>
                      {!link.active && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Hidden</span>}
                      <a href={`/destinations/${link.slug}`} target="_blank" rel="noopener noreferrer" title="View page" className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-[#1E88E5]"><ExternalLink size={14} /></a>
                      <button title="Edit" onClick={() => setForm({ ...emptyForm(link.tab), ...link, newHeading: "", file: null, preview: "", removeImage: false })} className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-blue-600"><Pencil size={14} /></button>
                      <button title="Delete" disabled={busy === link._id} onClick={() => remove(link)} className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-red-500 disabled:opacity-50">{busy === link._id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}</button>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
    </div>
  );
}
