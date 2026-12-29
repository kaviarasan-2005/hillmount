export function mediaUrl(source, base = import.meta.env.VITE_API_BASE || import.meta.env.VITE_API_BASE_URL || '') {
  if (!source || typeof source !== 'string') return '';
  const value = source.trim().replace(/\\/g, '/');
  if (/^(https?:|data:|blob:)/i.test(value) || value.startsWith('//')) return value;
  if (/^\/(?:src|assets|@vite|@fs)\//.test(value)) return value;
  const origin = base.replace(/\/+$/, '').replace(/\/api$/, '');
  return `${origin}/${value.replace(/^\/+/, '')}`;
}
