import catalog from "./data/catalog.json";

export const PILLARS = [
  {
    tag: "Plants & pots",
    title: "Curated from local growers",
    body: "Handpicked plants, ceramic pots and accessories sourced from nurseries and potters around Lucknow — not a generic warehouse catalog.",
    detail:
      "Every product on Vasukii is chosen (or grown) by someone within the city. We test demand before we commit to stock, so what you see is what's actually wanted here — not a copy-pasted national catalog.",
    link: "/shop",
    linkLabel: "Browse the shop",
  },
  {
    tag: "On-demand care",
    title: "Gardeners, when you need one",
    body: "Book a vetted local gardener for pruning, repotting, pest control or routine upkeep — no long-term contracts required.",
    detail:
      "Every gardener on Vasukii is interviewed, background-checked, and trial-tested before their first real booking. You pay per visit — no subscriptions, no lock-in, no middlemen you never meet.",
    link: "/what-we-do",
    linkLabel: "See how booking works",
  },
  {
    tag: "Design & install",
    title: "Custom gardens & plant walls",
    body: "For homes and offices ready to go further — full garden design and vertical plant wall installations, planned end to end.",
    detail:
      "From a single consultation to a fully installed vertical plant wall, we scope the space, quote transparently, and manage the project from first sketch to final handover — plus an optional maintenance plan after.",
    link: "/plant-walls",
    linkLabel: "Explore plant walls",
  },
];

export const STEPS = [
  {
    n: "01",
    title: "Tell us what your space needs",
    body: "A balcony, a courtyard, an office lobby — describe it over WhatsApp or Instagram DM and we'll point you the right way.",
  },
  {
    n: "02",
    title: "We connect the right local partner",
    body: "A grower for products, a vetted gardener for upkeep, or a designer for something bigger — matched to your city, your budget.",
  },
  {
    n: "03",
    title: "Your green space, delivered",
    body: "You get the plant, the visit, or the finished install — and we handle the coordination in between.",
  },
];

export const BLOG_CATEGORIES = ["All", "Plant Care", "Environment", "Behind Vasukii", "Design", "Community"];

export const BLOG_POSTS = [
  {
    category: "Plant Care",
    title: "5 Balcony Plants That Actually Survive Lucknow Summers",
    excerpt:
      "Most 'low-maintenance' plant lists aren't written for our summers. Here's what genuinely holds up past 40°C — and what to skip.",
    readTime: "4 min read",
  },
  {
    category: "Environment",
    title: "The Hidden Cost of an Empty Balcony",
    excerpt:
      "Urban heat, dust, and air quality are shaped block by block. What one green corner actually does for the air around it.",
    readTime: "6 min read",
  },
  {
    category: "Behind Vasukii",
    title: "Why We Test Every Product Before It Joins Our Catalog",
    excerpt:
      "No plant or pot goes online until it's been checked in person. Here's what our demand-testing process actually looks like.",
    readTime: "5 min read",
  },
  {
    category: "Design",
    title: "Vertical Gardens 101: What They Actually Cost (and Save)",
    excerpt:
      "A honest breakdown of vertical plant wall pricing, upkeep, and the return you can expect — for homes and offices alike.",
    readTime: "7 min read",
  },
  {
    category: "Community",
    title: "A Day in the Life of a Vasukii Gardener",
    excerpt:
      "From the first booking of the morning to the last watering can refill — what a real service day looks like on the ground.",
    readTime: "5 min read",
  },
  {
    category: "Environment",
    title: "One Plant, One Pot: How Small Choices Add Up",
    excerpt:
      "You don't need a rooftop forest to make a difference. The cumulative effect of small, consistent green choices across a city.",
    readTime: "4 min read",
  },
];

/* ---------------- shop: plants & pots ---------------- */

/* Products and categories now live in src/data/catalog.json (single source of truth). */
export const SHOP_CATEGORIES = ["All", ...catalog.categories.map((c) => c.name)];

export const PRODUCTS = catalog.products;

export const SHOP_TRUST = [
  { title: "Hyperlocal delivery", body: "Delivered within Lucknow city limits, usually in 1–3 days." },
  { title: "Personally confirmed", body: "Every order is confirmed on WhatsApp before it is sourced." },
  { title: "Healthy-plant promise", body: "Damaged or unhealthy on arrival? Tell us within 48 hours." },
  { title: "Pay on delivery or UPI", body: "Cash on delivery or UPI — no card details needed." },
];

export const SHOP_INFO = [
  { title: "Delivery", body: "We currently deliver only within Lucknow. Delivery is ₹75 per order, and free on orders of ₹399 and above. We confirm the exact charge for far-off areas on WhatsApp." },
  { title: "Payment", body: "UPI or cash on delivery. We confirm the final amount (including delivery) on WhatsApp before dispatch." },
  { title: "Replacement & returns", body: "Plants are living things — if one arrives damaged or unhealthy, send a photo within 48 hours and we will replace it. Used pots, tools and soil cannot be returned." },
  { title: "Plant care support", body: "Stuck with a droopy leaf? Message us or use the chat assistant on this site — care help is free for every customer." },
];

export const SHOP_FAQ = [
  { q: "Are the prices final?", a: "Prices shown are for the product. Delivery is ₹75, free on orders of ₹399 and above. Any size or variety difference is confirmed on WhatsApp before you pay." },
  { q: "What size are the plants?", a: "Most plants come in a 6–8 inch nursery bag or pot unless stated. Trees and bonsai vary — ask us on WhatsApp for a photo of the exact piece." },
  { q: "Do you deliver outside Lucknow?", a: "Not yet. We are launching city-first and will expand to other parts of Uttar Pradesh later." },
  { q: "How long does delivery take?", a: "Usually 1–3 days after confirmation, depending on availability from our local growers." },
  { q: "Can I order a custom combo or bulk order?", a: "Yes — for gifting, offices and events send us your budget and we will put a combo together." },
  { q: "Are the plants pet-safe?", a: "Where we know it, a Pet-safe or Toxic to pets tag is shown on the card. If unsure, ask before ordering." },
];

/* ---------------- plant walls & design ---------------- */

export const PLANT_WALL_PACKAGES = [
  {
    name: "Starter Balcony Package",
    price: "From ₹8,500",
    body: "A fixed-scope refresh for a single balcony or small courtyard — plant selection, pots, and a basic layout plan.",
    features: ["Site assessment", "Curated plant & pot set", "One-day installation", "30-day settling check-in"],
  },
  {
    name: "Premium Vertical Wall",
    price: "From ₹450/sq.ft",
    body: "A full vertical plant wall for a feature spot at home or in an office — priced by area and system type (final rate quoted after the site visit).",
    features: ["Custom irrigation-ready frame", "Mixed foliage design", "Weatherproofing for outdoor walls", "Quarterly maintenance plan"],
  },
  {
    name: "Full Custom Landscape",
    price: "Individually quoted",
    body: "End-to-end garden design for larger residential or commercial spaces — from concept sketch to final planting.",
    features: ["In-depth consultation", "Concept design ₹25–80/sq.ft", "Dedicated project lead", "Maintenance plans ₹3–10/sq.ft/month"],
  },
];

export const PLANT_WALL_PROCESS = [
  { n: "01", title: "Inquiry", body: "Tell us about the space — size, light, indoor or outdoor — over WhatsApp or the contact form." },
  { n: "02", title: "Site visit", body: "We visit within 48 hours to assess light, wall structure, and water access. Site consultation starts at ₹2,000 and is adjusted against the project if you go ahead." },
  { n: "03", title: "Proposal & quote", body: "A clear design concept, material list, and cost breakdown — typically within 3–5 days." },
  { n: "04", title: "Installation", body: "Our team installs the frame, irrigation (if needed), and plants — usually in a single visit for balcony-scale walls." },
  { n: "05", title: "Handover & care", body: "A walkthrough of how to maintain it, plus an optional recurring maintenance plan." },
];
