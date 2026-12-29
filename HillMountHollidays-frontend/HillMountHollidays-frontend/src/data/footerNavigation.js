import { footerDestination, footerHref } from "../utils/footerLinks.js";

const sections = [
  {
    id: "explore",
    label: "Explore HillMount",
    tagline: "Crafting unforgettable journeys from Coimbatore to the world.",

    columns: [
      {
        heading: "About",
        links: [
          { label: "Our Company", href: "/about-us#our-journey" },
          { label: "Our Team", href: "/about-us#meet-the-team" },
          { label: "Testimonials", href: "/testimonials" },
          { label: "Contact Us", href: "/contact" },
          { label: "Blogs", href: "/blog" },
          { label: "Career", href: "/careers", badge: "Hiring!" },
        ],
      },
      {
        heading: "Services",
        links: [
          { label: "Passport", href: "/services/passport" },
          { label: "Visa", href: "/services/visa" },
          { label: "Ticket", href: "/services/ticket" },
          { label: "Hotel", href: "/services/hotel" },
          { label: "Insurance", href: "/services/insurance" },
          { label: "Forex", href: "/services/currency" },
          { label: "Packages", href: "/services/packages" },
        ],
      },

    ],
  },
  {
    id: "india",
    label: "India Tour Packages",
    tagline: "From Kashmir to Kanyakumari — discover incredible India.",

    columns: [
      {
        heading: "North India",
        links: [
          { label: "Himachal Tour Packages", href: "#" },
          { label: "Kashmir Tour Packages", href: "#" },
          { label: "Leh Ladakh Tour Packages", href: "#" },
          { label: "Nainital Tour Packages", href: "#" },
          { label: "Amritsar Tour Packages", href: "#" },
          { label: "Agra Tour Packages", href: "#" },
          { label: "Uttarakhand Tour Packages", href: "#" },
          { label: "Dharamshala Tour Packages", href: "#" },
        ],
      },
      {
        heading: "South India",
        links: [
          { label: "Andaman & Nicobar Packages", href: "#" },
          { label: "Kerala Tour Packages", href: "#" },
          { label: "Coorg Tour Packages", href: "#" },
          { label: "Mysore Tour Packages", href: "#" },
          { label: "Pondicherry Tour Packages", href: "#" },
          { label: "Karnataka Tour Packages", href: "#" },
          { label: "Tamil Nadu Tour Packages", href: "#" },
          { label: "Andhra Pradesh Packages", href: "#" },
          { label: "Telangana Tour Packages", href: "#" },
        ],
      },
      {
        heading: "East & North East India",
        links: [
          { label: "Sikkim Darjeeling Packages", href: "#" },
          { label: "Odisha Tour Packages", href: "#" },
          { label: "Assam Tour Packages", href: "#" },
          { label: "Meghalaya Tour Packages", href: "#" },
          { label: "Imphal Tour Packages", href: "#" },
          { label: "Arunachal Pradesh Packages", href: "#" },
          { label: "Shillong Tour Packages", href: "#" },
          { label: "Nagaland Tour Packages", href: "#" },
        ],
      },
      {
        heading: "West & Central India",
        links: [
          { label: "Gujarat Tour Packages", href: "#" },
          { label: "Rajasthan Tour Packages", href: "#" },
          { label: "Madhya Pradesh Packages", href: "#" },
          { label: "Maharashtra Tour Packages", href: "#" },
          { label: "Goa Tour Packages", href: "#" },
          { label: "Rann of Kutch Packages", href: "#" },
          { label: "Indore Tour Packages", href: "#" },
          { label: "Ranthambore Tour Packages", href: "#" },
        ],
      },
    ],
  },
  {
    id: "world",
    label: "World Tour Packages",
    tagline: "190+ countries. Curated itineraries. Zero hassle.",

    columns: [
      {
        heading: "Europe",
        links: [
          { label: "Paris Tour Packages", href: "#" },
          { label: "Austria Tour Packages", href: "#" },
          { label: "Switzerland Tour Packages", href: "#" },
          { label: "Central & Eastern Europe", href: "#" },
          { label: "Greece Tour Packages", href: "#" },
          { label: "Italy Tour Packages", href: "#" },
          { label: "Germany Tour Packages", href: "#" },
          { label: "England Tour Packages", href: "#" },
        ],
      },
      {
        heading: "America",
        links: [
          { label: "New York Tour Packages", href: "#" },
          { label: "Chicago Tour Packages", href: "#" },
          { label: "Los Angeles Tour Packages", href: "#" },
          { label: "Canada Tour Packages", href: "#" },
          { label: "Niagara Falls Packages", href: "#" },
          { label: "Washington Tour Packages", href: "#" },
          { label: "Argentina Tour Packages", href: "#" },
          { label: "Brazil Tour Packages", href: "#" },
        ],
      },
      {
        heading: "South & Far East Asia",
        links: [
          { label: "Thailand Tour Packages", href: "#" },
          { label: "Vietnam Tour Packages", href: "#" },
          { label: "Bali Tour Packages", href: "#" },
          { label: "Japan Tour Packages", href: "#" },
          { label: "China Tour Packages", href: "#" },
          { label: "South Korea Tour Packages", href: "#" },
          { label: "Hong Kong Tour Packages", href: "#" },
          { label: "Sri Lanka Tour Packages", href: "#" },
        ],
      },
      {
        heading: "Africa & Middle East",
        links: [
          { label: "Kenya Tour Packages", href: "#" },
          { label: "Mauritius Tour Packages", href: "#" },
          { label: "South Africa Tour Packages", href: "#" },
          { label: "Dubai Tour Packages", href: "#" },
          { label: "Abu Dhabi Tour Packages", href: "#" },
          { label: "Qatar Tour Packages", href: "#" },
          { label: "Saudi Arabia Tour Packages", href: "#" },
          { label: "Australia & NZ Packages", href: "#" },
        ],
      },
    ],
  },
  {
    id: "tourism",
    label: "Tourism",
    tagline: "Tailored tourism experiences for every kind of traveller.",

    columns: [

      {
        heading: "India Destinations",
        links: [
          { label: "Maharashtra Tourism", href: "#" },
          { label: "Jaipur Tourism", href: "#" },
          { label: "Ahmedabad Tourism", href: "#" },
          { label: "Udaipur Tourism", href: "#" },
          { label: "Tamil-Nadu Tourism", href: "#" },
          { label: "Himachal-Pradesh Tourism", href: "#" },
          { label: "Gujarat Tourism", href: "#" },
          { label: "Munnar Tourism", href: "#" },
          { label: "Cochin Tourism", href: "#" },
          { label: "Assam Tourism", href: "#" },
        ],
      },
      {
        heading: "More India Destinations",
        links: [
          { label: "Chandigarh Tourism", href: "#" },
          { label: "Uttarakhand Tourism", href: "#" },
          { label: "Guwahati Tourism", href: "#" },
          { label: "Rishikesh Tourism", href: "#" },
          { label: "Haridwar Tourism", href: "#" },
          { label: "Mussoorie Tourism", href: "#" },
          { label: "Shimla Tourism", href: "#" },
          { label: "Varanasi Tourism", href: "#" },
          { label: "Alleppey Tourism", href: "#" },
          { label: "Chittorgarh Tourism", href: "#" },
          { label: "Ayodhya Tourism", href: "#" },
        ],
      },
      {
        heading: "Popular States & Cities",
        links: [
          { label: "Madhya-Pradesh Tourism", href: "#" },
          { label: "Lucknow Tourism", href: "#" },
          { label: "Meghalaya Tourism", href: "#" },
          { label: "Nainital Tourism", href: "#" },
          { label: "West-Bengal Tourism", href: "#" },
          { label: "Shillong Tourism", href: "#" },
          { label: "Karnataka Tourism", href: "#" },
          { label: "Manali Tourism", href: "#" },
          { label: "Amritsar Tourism", href: "#" },
        ],
      },
      {
        heading: "International Destinations",
        links: [
          { label: "Paris Tourism", href: "#" },
          { label: "Italy Tourism", href: "#" },
          { label: "Australia Tourism", href: "#" },
          { label: "Japan Tourism", href: "#" },
          { label: "London Tourism", href: "#" },
          { label: "Singapore Tourism", href: "#" },
          { label: "Vietnam Tourism", href: "#" },
          { label: "Dubai Tourism", href: "#" },
          { label: "Bali Tourism", href: "#" },
          { label: "Nepal Tourism", href: "#" },
        ],
      },
      {
        heading: "More International Destinations",
        links: [
          { label: "Bhutan Tourism", href: "#" },
          { label: "South Korea Tourism", href: "#" },
          { label: "Turkey Tourism", href: "#" },
          { label: "Thailand Tourism", href: "#" },
          { label: "Europe Tourism", href: "#" },
          { label: "India Tourism", href: "#", pill: true },
          { label: "World Tourism", href: "#", pill: true },
        ],
      },
    ],
  },
  {
    id: "speciality",
    label: "Speciality Tours",
    tagline: "Curated experiences for every kind of traveller.",

    columns: [
      {
        heading: "Bestselling Tours",
        links: [
          { label: "Womens' Special Tour Packages", href: "#" },
          { label: "Seniors' Special Tour Packages", href: "#" },
          { label: "Honeymoon Special Packages", href: "#" },
          { label: "Family Tour Packages", href: "#" },
        ],
      },
      {
        heading: "Curated Holidays from HillMount",
        links: [
          { label: "Tailor Made Holidays", href: "#" },
          { label: "Cruise", href: "#" },
          { label: "Weekend Getaway", href: "#" },
          { label: "Day Out", href: "#" },
        
        ],
      },
      
    ],
  },
];

const resolved = sections.map((tab) => ({ ...tab, columns: tab.columns.map((column) => ({ ...column, links: column.links.map((link) => ({ ...link, href: footerHref(tab.id, column.heading, link) })) })) }));
export const FOOTER_SECTIONS = resolved;
export const TOURISM_DESTINATIONS = resolved.find((tab) => tab.id === 'tourism').columns.flatMap((column) => column.links.filter((link) => link.href.startsWith('/tourism/')).map((link) => ({ slug: link.href.split('/').at(-1), name: link.label.replace(/ Tourism$/, '').replace(/-/g, ' '), query: footerDestination(link.label), region: column.heading.toLowerCase().includes('international') ? 'world' : 'india' })));
