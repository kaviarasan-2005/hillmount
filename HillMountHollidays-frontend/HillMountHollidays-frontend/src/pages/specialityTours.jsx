import { useSearchParams } from "react-router-dom";
import { Heart, Users, Flower2, Sun, Compass } from "lucide-react";
import HolidayCategoryLanding from "../components/HolidayCategoryLanding";
import HolidayListPage from "../components/HolidayListPage";
import { SPECIALITY_OPTIONS } from "../utils/specialityTours";
import HeroImg from "../assets/special/honeymoon.svg";

const CATEGORY_CONTENT = {
 honeymoon: { icon: Heart, desc: "Romantic group tours with thoughtfully planned stays and shared experiences for newlyweds." },
 senior: { icon: Sun, desc: "Comfortable group tours with well-paced itineraries and the support of an experienced tour manager." },
 women: { icon: Flower2, desc: "Explore with like-minded women on group tours filled with friendship and new experiences." },
 family: { icon: Users, desc: "Discover holidays for every generation, with experiences the whole family can share." },
 short: { icon: Compass, desc: "Make the most of a short break with group tours of up to five days." },
};

export default function SpecialityTours() {
 const [searchParams] = useSearchParams();
 const category = SPECIALITY_OPTIONS.find((option) => option.value === searchParams.get('category'));
 if (!category) return <HolidayCategoryLanding heroImage={HeroImg} title="Speciality Tours" icon={Compass} tagline="Travel your way" description="Choose a group holiday for the people and moments that matter to you." cards={SPECIALITY_OPTIONS.map((option) => ({ title: option.label, to: `/speciality-tours?category=${option.value}&travelType=GIT`, ...CATEGORY_CONTENT[option.value] }))} />;
 return <HolidayListPage key={category.value} packageType="speciality" groupLayout bannerIcon={CATEGORY_CONTENT[category.value].icon} filterBar={["destination", "days", "interest"]} heroTagline="Veena World Group Tours" heroTitle={[category.label]} heroDesc={CATEGORY_CONTENT[category.value].desc} detailPath="/speciality-tours" />;
}
