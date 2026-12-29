import HolidayCategoryLanding from "../components/HolidayCategoryLanding";
import { SITE_ICONS } from "../data/siteIcons";
import HeroImg from "../assets/customholidays.webp";

const CARDS = [
  {
    title: "Tailor Made Holidays",
    to: "/tailor-made-holidays",
    img: SITE_ICONS.tailorMade,
    desc: "Holidays designed around your dates, pace and interests — planned end to end by our team.",
  },
  {
    title: "Weekend Getaway",
    to: "/short-stay",
    img: SITE_ICONS.weekend,
    desc: "One to three night escapes for families, friends, colleagues and student groups.",
  },
  {
    title: "Day Outing",
    to: "/day-outing",
    img: SITE_ICONS.dayOuting,
    desc: "Resort days with pools, meals and activities — a full day of fun close to home.",
  },
];

export default function PersonalisedHolidays() {
 return <HolidayCategoryLanding heroImage={HeroImg} title="Personalised Holidays" tagline="Journeys crafted for you" description="Choose a tailor-made holiday, a quick weekend getaway or a relaxing day out." cards={CARDS} />;
}
