import { CircleCheck, CircleX } from 'lucide-react';
import { splitTourPoints } from '../utils/tourPoints';

export default function TourPoints({ value, excluded = false }) {
  const points = splitTourPoints(value);
  const Icon = excluded ? CircleX : CircleCheck;
  if (!points.length) return <p className="text-sm text-gray-500">{excluded ? 'Exclusions' : 'Inclusions'} will be confirmed by our team.</p>;
  return <ul className="space-y-3">{points.map((point, index) => <li key={index} className="flex items-start gap-3 text-[12.5px] leading-relaxed text-gray-700"><Icon size={18} aria-hidden="true" className={`shrink-0 mt-0.5 ${excluded ? 'text-red-500' : 'text-green-600'}`} /><span>{point}</span></li>)}</ul>;
}
