import HolidayListPage from "../components/HolidayListPage";
import { SITE_ICONS } from "../data/siteIcons";

const CustomizedHolidays = () => (
  <HolidayListPage
    packageType="customized"
    plainHero
    heroIcon={SITE_ICONS.tailorMade}
    filterBar={["destination", "interest", "days"]}
    fieldLabels={{ interest: "Travel Interest" }}
    heroTagline="Tailor-Made Holidays"
    heroTitle={["Designed", "Around You."]}
    heroDesc="Personalised journeys crafted with comfort, care, and the feeling of home."
    ctaLabel="Create My Journey"
    detailPath="/tailor-made-holidays"
  />
);

export default CustomizedHolidays;
