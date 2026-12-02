// One-off migration: classifies the existing products into the new taxonomy.
// Reads  src/data/catalog.json (previous structure) and rewrites it, plus taxonomy.json and the report.
// All existing fields (name, price, tint, blurb, image, badge, light, water, size, petSafe ...) are preserved.
import fs from "fs";

const prev = JSON.parse(fs.readFileSync("src/data/catalog.json", "utf8"));

/* ------------------------------ taxonomy ------------------------------ */
const P = "plant", S = "supply";
const cat = (slug, name, kind, subs = []) => ({ slug, name, kind, subs: subs.map(([s, n]) => ({ slug: s, name: n })) });
const categories = [
  cat("indoor-plants", "Indoor Plants", P, [["foliage-plants","Foliage Plants"],["hanging-plants","Hanging Plants"],["low-light-tolerant","Low-Light Tolerant Plants"],["indoor-flowering-plants","Indoor Flowering Plants"],["large-indoor-plants","Large Indoor Plants"]]),
  cat("outdoor-garden-plants", "Outdoor & Garden Plants", P, [["garden-plants","Garden Plants"],["ornamental-plants","Ornamental Plants"],["shrubs","Shrubs"],["landscape-plants","Landscape Plants"],["border-plants","Border Plants"]]),
  cat("flowering-plants", "Flowering Plants", P, [["seasonal-flowering-plants","Seasonal Flowering Plants"],["perennial-flowering-plants","Perennial Flowering Plants"],["flowering-shrubs","Flowering Shrubs"],["flowering-indoor-plants","Indoor Flowering Plants"]]),
  cat("herbs-kitchen-garden", "Herbs & Kitchen Garden", P, [["culinary-herbs","Culinary Herbs"],["aromatic-herbs","Aromatic Herbs"],["traditional-herbs","Traditional Herbs"]]),
  cat("vegetable-plants", "Vegetable Plants", P, [["leafy-vegetables","Leafy Vegetables"],["fruiting-vegetables","Fruiting Vegetables"],["seasonal-vegetables","Seasonal Vegetables"]]),
  cat("fruit-plants-trees", "Fruit Plants & Trees", P, [["fruit-plants","Fruit Plants"],["fruit-trees","Fruit Trees"],["citrus-plants","Citrus Plants"],["tropical-fruit-plants","Tropical Fruit Plants"]]),
  cat("succulents-cacti", "Succulents & Cacti", P, [["succulents","Succulents"],["cacti","Cacti"],["rare-succulents","Rare Succulents"]]),
  cat("climbers-creepers", "Climbers & Creepers", P, [["flowering-climbers","Flowering Climbers"],["foliage-climbers","Foliage Climbers"],["creeping-plants","Creeping Plants"]]),
  cat("palms-tropical-plants", "Palms & Tropical Plants", P, [["indoor-palms","Indoor Palms"],["outdoor-palms","Outdoor Palms"],["tropical-foliage-plants","Tropical Foliage Plants"]]),
  cat("bonsai-specialty-plants", "Bonsai & Specialty Plants", P, [["bonsai","Bonsai"],["rare-plants","Rare Plants"],["collector-plants","Collector Plants"],["specialty-varieties","Specialty Varieties"]]),
  // The shop also sells non-plant items; they need homes too (not in the original plant taxonomy).
  cat("pots-planters", "Pots & Planters", S),
  cat("soil-fertilizers", "Soil & Fertilizers", S),
  cat("seeds-bulbs", "Seeds & Bulbs", S),
  cat("garden-tools", "Garden Tools & Supplies", S),
  cat("combos-gifts", "Combos & Gifts", S),
];

const options = {
  environment: [["indoor","Indoor"],["outdoor","Outdoor"],["both","Indoor / Outdoor"]],
  sunlight: [["low-light","Low-Light Tolerant"],["indirect","Indirect Light"],["bright-indirect","Bright Indirect Light"],["partial-sun","Partial Sun"],["full-sun","Full Sun"]],
  maintenance: [["easy","Easy"],["moderate","Moderate"],["advanced","Advanced"]],
  watering: [["low","Low"],["moderate","Moderate"],["frequent","Frequent"]],
  growthHabit: [["upright","Upright"],["bushy","Bushy"],["hanging","Hanging"],["climbing","Climbing"],["creeping","Creeping"],["tree","Tree"],["compact","Compact"]],
  size: [["small","Small"],["medium","Medium"],["large","Large"]],
  placement: [["bedroom","Bedroom"],["living-room","Living Room"],["balcony","Balcony"],["office","Office"],["desk","Desk"],["garden","Garden"],["outdoor-space","Outdoor Space"]],
};

const collections = [
  { slug: "beginner-friendly", name: "Beginner-Friendly Plants", type: "rule", rule: { tagsAny: ["beginner"] } },
  { slug: "low-maintenance", name: "Low-Maintenance Plants", type: "rule", rule: { tagsAny: ["low-maintenance"] } },
  { slug: "low-light", name: "Low-Light Tolerant Plants", type: "rule", rule: { attr: { sunlight: ["low-light"] } } },
  { slug: "balcony", name: "Balcony Plants", type: "rule", rule: { attr: { placement: ["balcony"] } } },
  { slug: "office-desk", name: "Office & Desk Plants", type: "rule", rule: { attr: { placement: ["office", "desk"] } } },
  { slug: "bedroom", name: "Bedroom Plants", type: "rule", rule: { attr: { placement: ["bedroom"] } } },
  { slug: "living-room", name: "Living Room Plants", type: "rule", rule: { attr: { placement: ["living-room"] } } },
  { slug: "pet-friendly", name: "Pet-Friendly Plants", type: "rule", rule: { petSafe: true } },
  { slug: "statement-large", name: "Statement & Large Plants", type: "rule", rule: { tagsAny: ["statement"] } },
  { slug: "vastu-traditional", name: "Vastu & Traditional Plants", type: "rule", rule: { tagsAny: ["vastu", "traditional"] } },
  { slug: "gifting", name: "Plants for Gifting", type: "rule", rule: { tagsAny: ["gifting"] } },
  { slug: "air-friendly", name: "Air-Friendly Indoor Plants", type: "manual", productIds: [] },
  { slug: "best-sellers", name: "Best Sellers", type: "rule", rule: { badge: "Bestseller" } },
  { slug: "new-arrivals", name: "New Arrivals", type: "rule", rule: { flag: "isNew" } },
  { slug: "trending", name: "Trending Plants", type: "manual", productIds: [] },
  { slug: "rare-unique", name: "Rare & Unique Plants", type: "rule", rule: { tagsAny: ["rare"] } },
  { slug: "seasonal-picks", name: "Seasonal Picks", type: "rule", rule: { flag: "seasonal" } },
  { slug: "featured", name: "Featured Plants", type: "rule", rule: { flag: "featured" } },
  { slug: "all-plants", name: "All Plants", type: "rule", rule: { type: "plant" } },
].map((c, i) => ({ ...c, visible: true, order: i }));

/* ---------------- per-product classification (plants) ----------------
 key = existing product name. Fields:
 b botanical | c category | s subcategory | e environment | sun[] | m maintenance | w watering | h habit | pl placement[]
 t tags[] | syn synonyms[] (names for the SAME plant) | hi Hindi/regional names | review = note for owner            */
const T = {
 "Mogra (Arabian Jasmine)": { b:"Jasminum sambac", c:"flowering-plants", s:"flowering-shrubs", e:"outdoor", sun:["full-sun"], m:"moderate", w:"moderate", h:"bushy", pl:["balcony","garden"], t:["fragrant","puja","traditional"], syn:["arabian jasmine","jasmine","motia"], hi:["mogra","मोगरा"] },
 "Raat ki Rani (Cestrum nocturnum)": { b:"Cestrum nocturnum", c:"flowering-plants", s:"flowering-shrubs", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"bushy", pl:["garden","balcony"], t:["fragrant"], syn:["night queen","lady of the night"], hi:["raat ki rani","raat rani"] },
 "Champa (Plumeria)": { b:"Plumeria spp.", c:"flowering-plants", s:"perennial-flowering-plants", e:"outdoor", sun:["full-sun"], m:"easy", w:"low", h:"tree", pl:["garden","balcony"], t:["fragrant","puja","traditional"], syn:["plumeria","frangipani","temple tree"], hi:["champa","चंपा"], review:"Plumeria is a small tree; subcategory could also be Outdoor > Ornamental." },
 "Madhumalti (Rangoon Creeper)": { b:"Combretum indicum", c:"climbers-creepers", s:"flowering-climbers", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"climbing", pl:["garden","balcony"], t:["fragrant"], syn:["rangoon creeper","quisqualis"], hi:["madhumalti","madhu malti"] },
 "Desi & English Roses (Gulab)": { b:"Rosa spp.", c:"flowering-plants", s:"flowering-shrubs", e:"outdoor", sun:["full-sun"], m:"moderate", w:"moderate", h:"bushy", pl:["garden","balcony"], t:["fragrant"], syn:["rose","roses","desi rose","english rose"], hi:["gulab","गुलाब"] },
 "Parijat (Night-flowering Jasmine)": { b:"Nyctanthes arbor-tristis", c:"flowering-plants", s:"flowering-shrubs", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"tree", pl:["garden"], t:["fragrant","puja","traditional"], syn:["coral jasmine","night flowering jasmine"], hi:["parijat","harsingar","shiuli","हरसिंगार"], review:"Not a true Jasmine (Jasminum). Search treats it as a separate plant." },
 "Kewra": { b:"Pandanus odorifer", c:"outdoor-garden-plants", s:"garden-plants", e:"outdoor", sun:["full-sun","partial-sun"], m:"moderate", w:"frequent", h:"bushy", pl:["garden"], t:["fragrant"], syn:["screw pine","pandanus"], hi:["kewra","kewda","kevda"], review:"Confirm species and the right category with your nursery." },
 "Aromatic Herb Combo (Rosemary, Lemongrass, Mint)": { c:"herbs-kitchen-garden", s:"aromatic-herbs", e:"both", sun:["full-sun","partial-sun"], m:"easy", w:"moderate", h:"bushy", pl:["balcony"], t:["kitchen-garden","herbs","gifting"], syn:["herb combo","herb set"], hi:["pudina"], review:"Three plants in one listing, so no single botanical name." },
 "Lucky Bamboo": { b:"Dracaena sanderiana", c:"indoor-plants", s:"foliage-plants", e:"indoor", sun:["low-light","indirect"], m:"easy", w:"moderate", h:"upright", pl:["desk","office","living-room"], t:["beginner","lucky","vastu","gifting"], syn:["bamboo plant","ribbon dracaena"], hi:[] },
 "Money Plant": { b:"Epipremnum aureum", c:"indoor-plants", s:"foliage-plants", e:"both", sun:["low-light","indirect","bright-indirect"], m:"easy", w:"moderate", h:"climbing", pl:["bedroom","living-room","office","desk"], t:["beginner","low-maintenance","lucky","vastu","gifting"], syn:["pothos","golden pothos","devil's ivy","devils ivy","epipremnum"], hi:["मनी प्लांट"] },
 "Jade Plant (Crassula ovata)": { b:"Crassula ovata", c:"succulents-cacti", s:"succulents", e:"both", sun:["bright-indirect","partial-sun"], m:"easy", w:"low", h:"bushy", pl:["desk","office","living-room"], t:["lucky","gifting","low-maintenance"], syn:["jade","crassula","friendship tree"], hi:[] },
 "Tulsi (Holy Basil)": { b:"Ocimum tenuiflorum", c:"herbs-kitchen-garden", s:"traditional-herbs", e:"outdoor", sun:["full-sun"], m:"easy", w:"frequent", h:"bushy", pl:["balcony","garden"], t:["puja","traditional","vastu","beginner"], syn:["holy basil","ocimum sanctum","tulasi"], hi:["tulsi","तुलसी"] },
 "Shami Plant (Prosopis cineraria)": { b:"Prosopis cineraria", c:"outdoor-garden-plants", s:"landscape-plants", e:"outdoor", sun:["full-sun"], m:"easy", w:"low", h:"tree", pl:["garden","outdoor-space"], t:["traditional","puja","vastu"], syn:["khejri","jand","ghaf"], hi:["shami","शमी"] },
 "Snake Plant": { b:"Dracaena trifasciata", c:"indoor-plants", s:"foliage-plants", e:"both", sun:["low-light","indirect","bright-indirect"], m:"easy", w:"low", h:"upright", pl:["bedroom","living-room","office","desk"], t:["beginner","low-maintenance","vastu"], syn:["sansevieria","sansevieria trifasciata","mother-in-law's tongue","mother in law tongue"], hi:["स्नेक प्लांट"] },
 "Areca Palm": { b:"Dypsis lutescens", c:"palms-tropical-plants", s:"indoor-palms", e:"both", sun:["bright-indirect"], m:"moderate", w:"moderate", h:"upright", pl:["living-room","balcony"], t:["statement"], syn:["areca","golden cane palm","butterfly palm","yellow palm"], hi:[] },
 "Aloe Vera": { b:"Aloe vera", c:"succulents-cacti", s:"succulents", e:"both", sun:["bright-indirect","full-sun"], m:"easy", w:"low", h:"compact", pl:["balcony","living-room","desk"], t:["beginner","low-maintenance"], syn:["aloe","aloevera","aloe barbadensis"], hi:["ghritkumari","ghikuwar","एलोवेरा","घृतकुमारी"] },
 "Neem Tree (Azadirachta indica)": { b:"Azadirachta indica", c:"outdoor-garden-plants", s:"landscape-plants", e:"outdoor", sun:["full-sun"], m:"easy", w:"low", h:"tree", pl:["garden","outdoor-space"], t:["traditional"], syn:["margosa","indian lilac"], hi:["neem","नीम"] },
 "Giloy (Tinospora cordifolia)": { b:"Tinospora cordifolia", c:"climbers-creepers", s:"foliage-climbers", e:"outdoor", sun:["full-sun","partial-sun"], m:"easy", w:"moderate", h:"climbing", pl:["garden","balcony"], t:["traditional"], syn:["guduchi","heart-leaved moonseed"], hi:["giloy","गिलोय"] },
 "Curry Patta (Kadi Patta / Sweet Neem)": { b:"Murraya koenigii", c:"herbs-kitchen-garden", s:"culinary-herbs", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"bushy", pl:["garden","balcony"], t:["kitchen-garden"], syn:["curry leaf","curry leaf plant","sweet neem"], hi:["curry patta","kadi patta","kari patta","meetha neem"] },
 "Ashwagandha": { b:"Withania somnifera", c:"herbs-kitchen-garden", s:"traditional-herbs", e:"outdoor", sun:["full-sun"], m:"moderate", w:"low", h:"bushy", pl:["garden","balcony"], t:["traditional"], syn:["winter cherry","indian ginseng"], hi:["ashwagandha","asgandh"] },
 "Brahmi": { b:"Bacopa monnieri", c:"herbs-kitchen-garden", s:"traditional-herbs", e:"both", sun:["partial-sun"], m:"easy", w:"frequent", h:"creeping", pl:["balcony","garden"], t:["traditional"], syn:["bacopa","water hyssop"], hi:["brahmi","ब्राह्मी"], review:"'Brahmi' can mean Bacopa monnieri or Centella asiatica in different regions. Confirm which one you sell." },
 "Ajwain Plant (Carom Plant)": { b:"Plectranthus amboinicus", c:"herbs-kitchen-garden", s:"culinary-herbs", e:"both", sun:["bright-indirect","partial-sun"], m:"easy", w:"low", h:"bushy", pl:["balcony"], t:["kitchen-garden"], syn:["carom plant","indian borage","cuban oregano"], hi:["ajwain","ajwain patta"], review:"Most 'ajwain plants' sold are Plectranthus amboinicus, not Trachyspermum ammi (ajwain seed). Confirm." },
 "Tulsi (Medicinal Variety)": { b:"Ocimum tenuiflorum", c:"herbs-kitchen-garden", s:"traditional-herbs", e:"outdoor", sun:["full-sun"], m:"easy", w:"frequent", h:"bushy", pl:["balcony","garden"], t:["puja","traditional","vastu"], syn:["holy basil","ocimum sanctum","tulasi"], hi:["tulsi","तुलसी"], review:"Confirm which variety (Rama / Krishna / Vana)." },
 "Peace Lily": { b:"Spathiphyllum spp.", c:"indoor-plants", s:"indoor-flowering-plants", e:"indoor", sun:["low-light","indirect"], m:"easy", w:"moderate", h:"bushy", pl:["bedroom","living-room","office"], t:["beginner"], syn:["spathiphyllum","white sails"], hi:[] },
 "Spider Plant": { b:"Chlorophytum comosum", c:"indoor-plants", s:"hanging-plants", e:"both", sun:["indirect","bright-indirect"], m:"easy", w:"moderate", h:"hanging", pl:["bedroom","office","desk","balcony"], t:["beginner","hanging"], syn:["chlorophytum","ribbon plant","airplane plant"], hi:[] },
 "ZZ Plant": { b:"Zamioculcas zamiifolia", c:"indoor-plants", s:"foliage-plants", e:"indoor", sun:["low-light","indirect"], m:"easy", w:"low", h:"upright", pl:["office","bedroom","living-room"], t:["beginner","low-maintenance"], syn:["zz","zamioculcas","zanzibar gem","eternity plant"], hi:[] },
 "Ficus Elastica (Rubber Plant)": { b:"Ficus elastica", c:"indoor-plants", s:"large-indoor-plants", e:"both", sun:["bright-indirect"], m:"easy", w:"moderate", h:"upright", pl:["living-room","office"], t:["statement"], syn:["rubber plant","rubber tree","rubber fig","india rubber plant"], hi:[] },
 "Aglaonema (Chinese Evergreen)": { b:"Aglaonema spp.", c:"indoor-plants", s:"foliage-plants", e:"indoor", sun:["low-light","indirect"], m:"easy", w:"moderate", h:"bushy", pl:["bedroom","living-room","office"], t:["beginner"], syn:["chinese evergreen","aglonema"], hi:[] },
 "Dracaena (Golden / Rikki)": { b:"Dracaena spp.", c:"indoor-plants", s:"foliage-plants", e:"both", sun:["indirect","bright-indirect"], m:"easy", w:"moderate", h:"upright", pl:["living-room","office"], t:[], syn:["dracaena"], hi:[], review:"Confirm species/cultivar names for 'Golden' and 'Rikki'." },
 "Table Kamini": { b:"Murraya paniculata", c:"outdoor-garden-plants", s:"ornamental-plants", e:"both", sun:["bright-indirect","partial-sun"], m:"moderate", w:"moderate", h:"compact", pl:["desk","balcony","living-room"], t:["fragrant"], syn:["murraya","orange jasmine","kamini","mock orange"], hi:["kamini","table kamini"], review:"Check botanical name and whether to list under Indoor." },
 "Hibiscus (Gudhal — Local & Hybrid)": { b:"Hibiscus rosa-sinensis", c:"flowering-plants", s:"flowering-shrubs", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"bushy", pl:["garden","balcony"], t:["puja","traditional","beginner"], syn:["china rose","shoe flower","hibiscus"], hi:["gudhal","jaswand","गुड़हल"] },
 "Bougainvillea": { b:"Bougainvillea spp.", c:"climbers-creepers", s:"flowering-climbers", e:"outdoor", sun:["full-sun"], m:"easy", w:"low", h:"climbing", pl:["garden","balcony"], t:["beginner"], syn:["paper flower"], hi:["booganvillia"] },
 "Adenium (Desert Rose)": { b:"Adenium obesum", c:"succulents-cacti", s:"succulents", e:"outdoor", sun:["full-sun"], m:"moderate", w:"low", h:"compact", pl:["balcony","garden"], t:["flowering"], syn:["desert rose","adenium","impala lily"], hi:[] },
 "Marigold (Gainda — Seasonal)": { b:"Tagetes spp.", c:"flowering-plants", s:"seasonal-flowering-plants", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"bushy", pl:["garden","balcony"], t:["seasonal","puja","beginner"], syn:["tagetes"], hi:["gainda","genda","गेंदा"], seasonal:true },
 "Petunia (Seasonal)": { b:"Petunia spp.", c:"flowering-plants", s:"seasonal-flowering-plants", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"bushy", pl:["balcony","garden"], t:["seasonal"], syn:["petunia"], hi:[], seasonal:true },
 "Dahlia (Seasonal)": { b:"Dahlia spp.", c:"flowering-plants", s:"seasonal-flowering-plants", e:"outdoor", sun:["full-sun"], m:"moderate", w:"moderate", h:"bushy", pl:["garden"], t:["seasonal"], syn:["dahlia"], hi:[], seasonal:true },
 "Salvia": { b:"Salvia splendens", c:"flowering-plants", s:"seasonal-flowering-plants", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"upright", pl:["garden","balcony"], t:[], syn:["scarlet sage"], hi:[], review:"Confirm species (S. splendens assumed) and whether it is sold seasonally." },
 "Mango (Dussehri / Langra / Chausa / Amrapali)": { b:"Mangifera indica", c:"fruit-plants-trees", s:"fruit-trees", e:"outdoor", sun:["full-sun"], m:"moderate", w:"moderate", h:"tree", pl:["garden","outdoor-space"], t:[], syn:["aam"], hi:["aam","आम"] },
 "Guava (Allahabadi Safeda)": { b:"Psidium guajava", c:"fruit-plants-trees", s:"fruit-trees", e:"outdoor", sun:["full-sun"], m:"easy", w:"moderate", h:"tree", pl:["garden","outdoor-space"], t:[], syn:["guava"], hi:["amrud","अमरूद"] },
 "Citrus (Lemon & Kinnow/Narangi)": { b:"Citrus spp.", c:"fruit-plants-trees", s:"citrus-plants", e:"outdoor", sun:["full-sun"], m:"moderate", w:"moderate", h:"tree", pl:["garden","balcony"], t:[], syn:["lemon","kinnow","orange","citrus"], hi:["nimbu","narangi","नींबू"], review:"Several citrus types in one listing." },
 "Pomegranate (Anar)": { b:"Punica granatum", c:"fruit-plants-trees", s:"fruit-plants", e:"outdoor", sun:["full-sun"], m:"easy", w:"low", h:"bushy", pl:["garden","balcony"], t:[], syn:["pomegranate"], hi:["anar","अनार"] },
 "Chikoo (Sapodilla)": { b:"Manilkara zapota", c:"fruit-plants-trees", s:"tropical-fruit-plants", e:"outdoor", sun:["full-sun"], m:"moderate", w:"moderate", h:"tree", pl:["garden","outdoor-space"], t:[], syn:["sapodilla","sapota","chiku"], hi:["chikoo","chiku"] },
 "Papaya & Jackfruit (Kathal)": { b:"Carica papaya / Artocarpus heterophyllus", c:"fruit-plants-trees", s:"tropical-fruit-plants", e:"outdoor", sun:["full-sun"], m:"moderate", w:"moderate", h:"tree", pl:["garden","outdoor-space"], t:[], syn:["papaya","jackfruit"], hi:["papita","kathal"], review:"Two different plants in one listing. Consider splitting into two products." },
 "Amla & Ber (Jujube)": { b:"Phyllanthus emblica / Ziziphus mauritiana", c:"fruit-plants-trees", s:"fruit-trees", e:"outdoor", sun:["full-sun"], m:"easy", w:"low", h:"tree", pl:["garden","outdoor-space"], t:[], syn:["indian gooseberry","jujube"], hi:["amla","ber","आंवला"], review:"Two different plants in one listing. Consider splitting into two products." },
 "Succulent Mix (Echeveria, Haworthia, Sedum)": { c:"succulents-cacti", s:"succulents", e:"both", sun:["bright-indirect"], m:"easy", w:"low", h:"compact", pl:["desk","office"], t:["beginner","low-maintenance"], syn:["succulents","echeveria","haworthia","sedum"], hi:[], review:"Mixed genera, so no single botanical name." },
 "Mini Desk Cacti (Mammillaria & more)": { b:"Mammillaria spp.", c:"succulents-cacti", s:"cacti", e:"both", sun:["bright-indirect","full-sun"], m:"easy", w:"low", h:"compact", pl:["desk","balcony"], t:["beginner","low-maintenance"], syn:["cactus","cacti","mammillaria"], hi:[] },
 "Ficus Bonsai": { b:"Ficus spp.", c:"bonsai-specialty-plants", s:"bonsai", e:"both", sun:["bright-indirect"], m:"advanced", w:"moderate", h:"tree", pl:["living-room","office"], t:["gifting"], syn:["bonsai","ficus"], hi:["बोनसाई"] },
 "Banyan Bonsai": { b:"Ficus benghalensis", c:"bonsai-specialty-plants", s:"bonsai", e:"both", sun:["bright-indirect"], m:"advanced", w:"moderate", h:"tree", pl:["living-room","office"], t:["gifting","statement"], syn:["bonsai","banyan"], hi:["bargad","vat","बरगद"] },
 "Carmona Micro-tree Bonsai": { b:"Carmona retusa", c:"bonsai-specialty-plants", s:"bonsai", e:"both", sun:["bright-indirect"], m:"advanced", w:"moderate", h:"tree", pl:["living-room","desk"], t:["gifting"], syn:["bonsai","fukien tea","ehretia microphylla"], hi:[] },
 "Syngonium": { b:"Syngonium podophyllum", c:"indoor-plants", s:"foliage-plants", e:"indoor", sun:["low-light","indirect"], m:"easy", w:"moderate", h:"climbing", pl:["bedroom","office","desk"], t:["beginner"], syn:["arrowhead plant","arrowhead vine","nephthytis"], hi:[] },
};
// supplies map from old category label
const SUPPLY = { "Pots":"pots-planters","Soil & Fertilizers":"soil-fertilizers","Seeds & Bulbs":"seeds-bulbs","Garden Tools":"garden-tools","Combos":"combos-gifts" };
const SUPPLY_TAGS = { "Gifting Combo (Plant + Ceramic Pot)":["gifting"], "Starter Balcony Combo":["gifting"], "Work-from-Home Desk Combo":["gifting"] };

const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const priceNum = (p) => Number(String(p).replace(/[^\d]/g, "")) || 0;
const catName = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

const missing = Object.keys(T).filter((n) => !prev.products.find((p) => p.name === n));
if (missing.length) { console.error("Names not found:", missing); process.exit(1); }

const report = [["Product ID","Product name","Botanical name","Existing category","New category","New subcategory","Tags","Attributes added","Missing information","Verification status","Review note"]];
const products = prev.products.map((p) => {
  const { attrs: _old, group: _g, ...base } = p; // old provisional attrs/group replaced by the new schema
  const legacyCategory = p.category;
  const t = T[p.name];
  const isPlant = !!t;
  const categorySlug = isPlant ? t.c : SUPPLY[legacyCategory];
  if (!categorySlug) throw new Error("No category for " + p.name);
  const out = {
    ...base,
    slug: slugify(p.name),
    type: isPlant ? "plant" : "supply",
    legacyCategory,
    category: catName[categorySlug],
    categorySlug,
    subcategorySlug: isPlant ? t.s : "",
    commonName: p.name.replace(/\s*\(.*?\)\s*/g, " ").trim(),
    botanicalName: isPlant ? (t.b || "") : "",
    hindiNames: isPlant ? t.hi : [],
    synonyms: isPlant ? t.syn : [],
    tags: isPlant ? [...t.t] : (SUPPLY_TAGS[p.name] || []),
    priceNum: priceNum(p.price),
    status: "published",
    stock: null,          // null = stock not tracked yet (shown as available)
    available: true,
    featured: false,
    isNew: false,
    seasonal: !!(isPlant && t.seasonal),
  };
  if (isPlant) {
    out.attrs = { environment: t.e, sunlight: t.sun, maintenance: t.m, watering: t.w, growthHabit: t.h, placement: t.pl };
    out.attrsVerified = false;
    // pet safety: only the owner-provided value (top-level petSafe) is ever used
  }
  const added = isPlant ? Object.keys(out.attrs).join(", ") : "";
  const miss = isPlant ? ["size (not provided)", ...(out.botanicalName ? [] : ["botanical name"]), "soil requirements", "mature size", "stock quantity"].join("; ") : "stock quantity";
  const status = isPlant ? (t.review ? "NEEDS REVIEW" : "Provisional (confirm care attributes)") : "Classified (supply item)";
  report.push([p.id, p.name, out.botanicalName, legacyCategory, out.category, isPlant ? (categories.find(c=>c.slug===categorySlug).subs.find(s=>s.slug===t.s)?.name || "") : "", out.tags.join("|"), added, miss, status, t?.review || ""]);
  return out;
});

const catalog = {
  meta: {
    brand: "Vasukii", currency: "INR", version: 2,
    notes: [
      "Static copy of the catalogue. Used by the shop until Firebase is configured, and as the seed for the admin 'Import existing products' button.",
      "Original display fields are preserved. New fields: slug, type, categorySlug, subcategorySlug, commonName, botanicalName, hindiNames, synonyms, tags, attrs, status, stock, available, featured, isNew, seasonal.",
      "attrs are provisional horticultural suggestions (attrsVerified=false). Confirm them in the admin panel.",
      "Pet safety is never inferred: only the owner-provided top-level petSafe value is used.",
    ],
  },
  products,
};
const taxonomy = { categories, options, collections };

fs.writeFileSync("src/data/catalog.json", JSON.stringify(catalog, null, 2) + "\n");
fs.writeFileSync("src/data/taxonomy.json", JSON.stringify(taxonomy, null, 2) + "\n");
const csv = report.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n") + "\n";
fs.writeFileSync("docs/classification-report.csv", csv);
const need = report.filter((r) => r[9] === "NEEDS REVIEW").length;
console.log("products:", products.length, "| plants:", products.filter(p=>p.type==="plant").length, "| supplies:", products.filter(p=>p.type==="supply").length, "| needs review:", need);
