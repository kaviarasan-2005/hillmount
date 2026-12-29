import HolidayListPage from "../components/HolidayListPage";
import { SITE_ICONS } from "../data/siteIcons";

const ShortStay = () => (
  <HolidayListPage
    packageType="short-stay"
    plainHero
    heroIcon={SITE_ICONS.weekend}
    filterBar={["nights", "destination", "experience"]}
    heroTagline="Quick Getaways"
    heroTitle={["Big Experiences.", "Short on Time."]}
    heroDesc="Perfectly packed short breaks for weekends, long weekends, and quick escapes."
    ctaLabel="Find My Quick Trip"
    detailPath="/short-stay"
  />
);

export default ShortStay;
