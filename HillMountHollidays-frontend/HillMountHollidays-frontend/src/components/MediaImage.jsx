import { useState } from 'react';
import { mediaUrl } from '../utils/media';

// Missing originals are reported, never replaced with an unrelated stock photo.
export default function MediaImage({ src, alt = '', className = '', onError, ...props }) {
  const resolved = mediaUrl(src);
  const [failed, setFailed] = useState('');
  if (!resolved || failed === resolved) return <span role="img" aria-label={`${alt}: original image unavailable`} title="The original image file is missing. Upload a replacement in admin." className={`inline-flex items-center justify-center bg-slate-50 text-slate-500 text-[10px] text-center p-1 ${className}`}>Original image unavailable</span>;
  return <img {...props} src={resolved} alt={alt} className={className} onError={() => setFailed(resolved)} />;
}
