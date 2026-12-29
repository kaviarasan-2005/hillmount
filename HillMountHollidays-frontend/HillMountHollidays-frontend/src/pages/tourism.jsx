import { Link, useParams } from 'react-router-dom';
import { TOURISM_DESTINATIONS } from '../data/footerNavigation';
import IndiaTours from './indiaTours';
import WorldTours from './worldTours';

export default function Tourism() {
  const { destination } = useParams();
  const place = TOURISM_DESTINATIONS.find((item) => item.slug === destination);
  if (!place) return <div className="max-w-3xl mx-auto px-5 py-24 text-center"><h1 className="text-2xl font-bold text-[#142b49]">Tourism destination not found</h1><Link to="/explore-destinations" className="text-[#1E88E5] inline-block mt-5">Explore all destinations</Link></div>;
  const Page = place.region === 'india' ? IndiaTours : WorldTours;
  return <Page key={place.slug} destinationOverride={place.query} tourismTitle={`${place.name} Tourism`} />;
}
