// Static taxonomy for Konexn Afrika, taken from the rebuild spec (§8).

export const CATEGORIES = [
  { name: "Automotive / Car Services", slug: "automotive-car-services", icon: "car" },
  { name: "Career Training and Education Services", slug: "career-training-and-education-services", icon: "graduation" },
  { name: "Catering and Food Services", slug: "catering-and-food-services", icon: "utensils" },
  { name: "Childcare Services", slug: "childcare-services", icon: "baby" },
  { name: "Computer Repair and IT Support", slug: "computer-repair-and-it-support", icon: "laptop" },
  { name: "Event Planning", slug: "event-planning", icon: "calendar" },
  { name: "Financial Services", slug: "financial-services", icon: "chart" },
  { name: "General/Others", slug: "general-others", icon: "grid" },
  { name: "Health & Medical Services", slug: "health-medical-services", icon: "heart" },
  { name: "Home Services", slug: "home-services", icon: "home" },
  { name: "Legal Services", slug: "legal-services", icon: "balance" },
  { name: "Logistics / Transportation Services", slug: "logistics-transportation-services", icon: "truck" },
  { name: "Photography & Videography", slug: "photography-videography", icon: "camera" },
  { name: "Real Estate Services", slug: "real-estate-services", icon: "building" },
  { name: "Tax Services", slug: "tax-services", icon: "receipt" },
  { name: "Translation and Interpretation", slug: "translation-and-interpretation", icon: "language" },
  { name: "Web & Graphic Design", slug: "web-graphic-design", icon: "palette" },
];

export const TYPES = [
  "Nigerian", "South African", "Algerian", "Angolan", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cabo Verde", "Cameroonian",
  "Central African", "Chad", "Comoros", "Congolese", "Djibouti", "Egyptian", "Equatorial Guinean", "Eritrean", "Eswatini", "Ethiopian",
  "Gabonese", "Gambian", "Ghanaian", "Guinean", "Ivorian", "Kenyan", "Lesotho", "Liberian", "Libyan", "Madagascan", "Malawian",
  "Malian", "Mauritanian", "Mauritian", "Moroccan", "Mozambican", "Namibian", "Rwandan", "Nigerien", "São Tomé and Príncipe", "Senegalese",
  "Seychellois", "Sierra Leonean", "Somali", "South Sudanese", "Sudanese", "Tanzanian", "Togolese", "Tunisian", "Ugandan", "Zambian", "Zimbabwean",
].map((t) => ({
  label: `${t} Owned Business`,
  key: t.toLowerCase().replace(/[^a-z]+/g, "_") + "_owned_business",
}));

export const LOCATIONS = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia",
  "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
  "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
  "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
  "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington State", "West Virginia", "Wisconsin", "Wyoming", "Washington DC",
].map((l) => ({
  name: l,
  slug: l === "Washington DC" ? "dc" : l.toLowerCase().replace(/\s+/g, "-"),
}));

export const PLANS = [
  { id: "free", name: "Free", price: 0, interval: "month", features: [
    "Browse African Owned businesses in USA",
    "View businesses contact information",
    "Access to live chat",
    "Unlimited content",
  ]},
  { id: "monthly", name: "Monthly", price: 0, interval: "month", features: [
    "1 Featured Ad",
    "Priority customer support for any inquiries or issues",
    "Early access to new features and updates",
  ]},
  { id: "yearly", name: "Yearly", price: 0, interval: "year", features: [
    "1 Featured Ad",
    "Priority customer support for any inquiries or issues",
    "Early access to new features and updates",
  ]},
];

export const FAQS = [
  { q: "What is Konexn Afrika Business Marketplace?", a: "Konexn Afrika Business Marketplace is an online platform that connects and promotes African-owned businesses in the USA. It serves as a directory for users to discover and support these businesses." },
  { q: "How can I list my African-owned business on Konexn Afrika Business Marketplace?", a: "Listing your business is easy! Simply visit our website and click on the \"Submit Listing\" button. Follow the prompts, provide the necessary information, and submit your listing. Our team will review it, and once approved, your business will be visible on the platform." },
  { q: "Is there a cost to list my business on Konexn Afrika Business Marketplace?", a: "Basic business listings on Konexn Afrika Business Marketplace are free. However, we also offer premium listing options with additional features and benefits. Please check our website or contact us for more information on premium listing packages." },
  { q: "Can anyone use Konexn Afrika Business Marketplace, or is it only for African-owned businesses?", a: "Konexn Afrika Business Marketplace is open to all users who want to discover and support African-owned businesses. While its primary focus is on promoting African entrepreneurship, anyone can browse the platform and engage with the listed businesses." },
  { q: "How can I connect with other African entrepreneurs through Konexn Afrika Business Marketplace?", a: "Konexn Afrika Business Marketplace provides various networking opportunities. You can reach out to other entrepreneurs through their business profiles, participate in forums or discussions, and attend virtual events or workshops organized by the platform." },
  { q: "Can I purchase products or services directly through Konexn Afrika Business Marketplace?", a: "Konexn Afrika Business Marketplace serves as a platform for discovering businesses. Transactions are typically conducted directly with the business owners, either online or in-person, depending on their individual operations." },
  { q: "How can I contact Konexn Afrika for support or inquiries?", a: "For any support or inquiries, please email us at hello@konexnafrika.com. Our team will be happy to assist you and address your questions or concerns." },
];

export const TESTIMONIALS = [
  { quote: "Konexn Afrika connects African-owned businesses in the USA, creating an invaluable platform for growth and collaboration. A game-changer for entrepreneurs!", name: "John Enobong", role: "Business Owner" },
  { quote: "Submitting my listing on Konexn Afrika was a breeze! Within days, I saw increased visibility and new customers. Highly recommended!", name: "Sarah M.", role: "Business Owner" },
  { quote: "Browsing through African-owned businesses on Konexn Afrika is a joy! It's a one-stop shop for unique products and services that celebrate African culture.", name: "Ogechukwu Paul", role: "Business Owner" },
];

export const BLOG_POSTS = [
  { slug: "how-to-register-a-business-in-the-usa", title: "How To Register A Business In The USA", category: "Business", date: "September 1, 2025", author: "Konexn Afrika", excerpt: "1. Decide on Your Business Structure. The structure determines taxes, liability, and registration requirements. Common types: Many small businesses choose LLC for liability protection and tax flexibility. 2. Choose a Business Name 3. Register with the State 4. Get an Employer Identification Number (EIN) 5. Register for State & Local Taxes 6. Apply for Licenses" },
  { slug: "how-to-create-listing-that-gets-traffic", title: "How to Create a Classified Listing that Gets Traffic", category: "Entertainment", date: "July 3, 2019", author: "", excerpt: "Dimply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry’s standard dumy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries.imply dummy text of the printing and typesetting industry" },
];

export function categoryBySlug(slug) {
  return CATEGORIES.find((c) => c.slug === slug) || null;
}
export function locationBySlug(slug) {
  return LOCATIONS.find((l) => l.slug === slug) || null;
}
export function typeByKey(key) {
  return TYPES.find((t) => t.key === key) || null;
}
