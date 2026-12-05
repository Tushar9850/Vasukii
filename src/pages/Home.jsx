import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Reveal, AnimatedPlant } from "../components/UI.jsx";
import { PILLARS, SHOP_TRUST } from "../data.js";
import { WHATSAPP, INSTAGRAM } from "../components/Nav.jsx";
import SEO, { SITE_URL } from "../components/SEO.jsx";
import SmartImg from "../components/SmartImg.jsx";
import SeeItInYourSpace from "../components/SeeItInYourSpace.jsx";
import { TAXONOMY_OPTIONS as OPT } from "../lib/store.js";
import { MEDIA, TESTIMONIALS } from "../data/media.js";
import { useCatalog } from "../lib/store.js";
import { useCart } from "../lib/cart.js";
import { useSaved } from "../lib/saved.js";
import { inCollection, isAvailable, priceOf } from "../lib/catalog.js";

const LOCAL_BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "GardenStore",
  name: "Vasukii",
  description: "Vasukii brings local plants, pots, on-demand gardening, and custom plant wall design onto one platform — starting in Lucknow.",
  url: SITE_URL,
  image: `${SITE_URL}/vasukii-logo.png`,
  address: { "@type": "PostalAddress", addressLocality: "Lucknow", addressRegion: "Uttar Pradesh", addressCountry: "IN" },
  areaServed: "Lucknow, Uttar Pradesh",
  priceRange: "₹₹",
};

const Kicker = ({ children, className = "" }) => (
  <p className={"mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-500 " + className}>{children}</p>
);
const H2 = ({ children, id }) => (
  <h2 id={id} className="font-serif text-[32px] font-medium leading-[1.15] tracking-[-0.015em] text-stone-50 md:text-[40px]">{children}</h2>
);
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const ICONS = [
  <path key="a" d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Zm-3 9 2 2 4-4" />,
  <path key="b" d="M4 11l8-7 8 7v9H4v-9Zm6 9v-5h4v5" />,
  <path key="c" d="M8 4h8M8 8h8M10 8c4 0 5 3 5 4s-1 4-6 4l6 4" />,
  <path key="d" d="M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11Zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
];

const LIGHTS = [
  { label: "Low light", match: ["low-light"] },
  { label: "Bright indirect", match: ["bright-indirect", "indirect"] },
  { label: "Direct sun", match: ["full-sun"] },
];
const UPKEEP = [
  { label: "Low maintenance", desc: "Forgiving, easy care", match: ["easy"] },
  { label: "Hands-on", desc: "Happy with regular attention", match: ["moderate", "advanced"] },
];

const SPACES = [
  { key: "balcony", title: "Balconies", sub: "Sun-hardy plants for open spaces", to: "/shop?col=balcony#products", slug: "balcony", img: MEDIA.spaces.balcony },
  { key: "low-light", title: "Low-light corners", sub: "Calm greens for bedrooms & lounges", to: "/shop?col=low-light#products", slug: "low-light", img: MEDIA.spaces.lowLight },
  { key: "office-desk", title: "Desk & office", sub: "Compact plants for focused spaces", to: "/shop?col=office-desk#products", slug: "office-desk", img: MEDIA.spaces.desk },
  { key: "pots", title: "Pots & planters", sub: "Ceramic, cement & terracotta", to: "/shop?cat=pots-planters#products", cat: "pots-planters", img: MEDIA.spaces.pots },
  { key: "gifting", title: "Gifting", sub: "Combos & plants to gift", to: "/shop?col=gifting#products", slug: "gifting", img: MEDIA.spaces.gifting },
];

const tagLabel = (t) => t.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export default function Home() {
  const { products, collections } = useCatalog();
  const { add, qtyOf, count: bagCount } = useCart();
  const saved = useSaved();
  const [light, setLight] = useState(0);
  const [upkeep, setUpkeep] = useState(0);
  const [toast, setToast] = useState("");

  const plants = useMemo(() => products.filter((p) => p.type === "plant" && isAvailable(p)), [products]);
  const spaceCounts = useMemo(() => {
    const out = {};
    SPACES.forEach((s) => {
      out[s.key] = s.cat ? products.filter((p) => p.categorySlug === s.cat).length : products.filter((p) => { const c = collections.find((x) => x.slug === s.slug); return c && inCollection(p, c); }).length;
    });
    return out;
  }, [products, collections]);

  const signature = useMemo(() => {
    const score = (p) => (p.featured ? 4 : 0) + (p.badge ? 2 : 0) + (p.image ? 1 : 0);
    return [...plants].sort((a, b) => score(b) - score(a)).slice(0, 8);
  }, [plants]);

  // Products shown in "See it in your space", mapped to the visualizer's item shape. Only real catalogue data is used.
  const spaceItems = useMemo(() => {
    const rank = (p) => (p.heightCm ? 2 : 0) + (p.image ? 1 : 0);
    const label = (list, vals) => (vals || []).map((v) => list.find(([x]) => x === v)?.[1]).filter(Boolean).join(", ");
    return [...plants].filter((p) => p.heightCm || p.image).sort((a, b) => rank(b) - rank(a)).slice(0, 5).map((p) => {
      const base = p.name.split(" (")[0];
      return {
        id: p.id || p.name, raw: p, name: base, shortLabel: base.length > 18 ? base.slice(0, 16) + "…" : base,
        botanicalName: p.botanicalName || "", heightCm: p.heightCm || null, vessel: p.size && /pot/i.test(p.size) ? p.size : "",
        lightRequirement: p.light || label(OPT.sunlight, p.attrs?.sunlight),
        wateringCadence: p.water || (p.attrs?.watering ? `${label(OPT.watering, [p.attrs.watering])} watering needs` : ""),
        careNote: p.blurb || "", priceInr: priceOf(p), image: p.image, tint: p.tint,
      };
    });
  }, [plants]);

  const matches = useMemo(() => {
    const L = LIGHTS[light].match, U = UPKEEP[upkeep].match;
    return plants.filter((p) => p.attrs?.sunlight?.some((x) => L.includes(x)) && U.includes(p.attrs?.maintenance)).sort((a, b) => Number(!!b.image) - Number(!!a.image)).slice(0, 3);
  }, [plants, light, upkeep]);

  const addToBag = (p) => {
    add(p);
    setToast(`${p.name} added to your bag`);
    setTimeout(() => setToast((t) => (t.startsWith(p.name) ? "" : t)), 2600);
  };

  return (
    <>
      <SEO title="Plants, Pots & Garden Care in Lucknow" description="Vasukii brings local plants, pots, on-demand gardening, and custom plant wall design onto one platform — starting in Lucknow." path="/" jsonLd={LOCAL_BUSINESS_JSON_LD} />

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[4px] bg-stone-50 px-5 py-3 text-[13px] tracking-wide text-emerald-950 shadow-lg">✓ {toast}</div>
      )}

      {/* ---------------- hero (animated plant, as in the original design) ---------------- */}
      <header className="relative overflow-hidden px-6 pb-24 pt-20 sm:pt-24">
        <div
          className="pointer-events-none absolute -right-40 -top-52 h-[640px] w-[640px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(110,139,106,0.16) 0%, rgba(110,139,106,0) 70%)" }}
        ></div>
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 sm:grid-cols-[1.15fr_0.85fr]">
          <div className="relative">
            <h1 className="font-serif text-[52px] font-medium leading-[1.02] tracking-[-0.02em] text-stone-50 sm:text-[68px] lg:text-[84px]">
              Calm Spaces,
              <br />
              <em className="italic font-medium text-emerald-700">Rooted in Craft.</em>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-stone-300">
              Vasukii brings local growers, gardeners and designers onto one platform, so your
              space gets exactly what it needs — starting right here in Lucknow.
            </p>
            <div className="mt-9 flex flex-wrap gap-3.5">
              <a
                href="#signature-edit"
                onClick={(e) => { e.preventDefault(); scrollTo("signature-edit"); }}
                className="inline-flex items-center gap-2 rounded-full bg-[#5A7957] px-6 py-3.5 text-sm font-semibold text-[#FAF9F6] transition-transform hover:-translate-y-0.5"
              >
                Shop Signature →
              </a>
              <a
                href="#spaces"
                onClick={(e) => { e.preventDefault(); scrollTo("spaces"); }}
                className="inline-flex items-center gap-2 rounded-full border border-stone-900/25 px-6 py-3.5 text-sm font-semibold text-stone-50 transition hover:bg-stone-900/5"
              >
                Explore spaces
              </a>
            </div>
          </div>

          <div className="relative flex aspect-square w-full max-w-[440px] items-center justify-center justify-self-center">
            <div className="absolute aspect-square w-full max-w-[380px] rounded-full border border-emerald-300/20"></div>
            <div className="absolute aspect-square w-full max-w-[460px] rounded-full border border-dashed border-emerald-300/10"></div>
            <AnimatedPlant />
          </div>
        </div>
      </header>

      {/* ---------------- assurance strip (real policies) ---------------- */}
      <section aria-label="Delivery and care promises" className="border-b border-stone-800 bg-emerald-900">
        <div className="mx-auto max-w-[1360px] px-5 py-8 md:px-12 md:py-10">
          <div className="grid grid-cols-1 divide-y divide-stone-800 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {SHOP_TRUST.map((t, i) => (
              <div key={t.title} className="flex items-start gap-3.5 py-4 sm:px-6 sm:py-1 lg:first:pl-0">
                <svg className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[i % ICONS.length]}</svg>
                <div>
                  <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-stone-50">{t.title}</h2>
                  <p className="mt-1 text-[13px] leading-[1.5] text-stone-300">{t.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- shop by space ---------------- */}
      <section id="spaces" className="mx-auto max-w-[1360px] scroll-mt-20 px-5 py-16 md:px-12 md:py-24" aria-labelledby="h-spaces">
        <div className="mb-10 flex flex-col justify-between gap-4 md:mb-12 md:flex-row md:items-end">
          <div><Kicker>Curated by light &amp; room</Kicker><H2 id="h-spaces">Shop by Space</H2></div>
          <p className="max-w-[420px] text-[14px] text-stone-300 md:text-[15px]">Pick the corner you're styling and see what suits it. Each tile opens the shop already filtered.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-5">
          {SPACES.filter((s) => spaceCounts[s.key] > 0).map((s) => (
            <Link key={s.key} to={s.to} className="group block overflow-hidden rounded-[4px] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2" aria-label={`${s.title}, ${spaceCounts[s.key]} products`}>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-emerald-900">
                <SmartImg src={s.img} className="h-full w-full object-cover transition-transform duration-[650ms] group-hover:scale-[1.035]" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(28,31,26,0) 45%, rgba(28,31,26,0.72) 100%)" }} />
                <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                  <h3 className="font-serif text-[22px] font-medium leading-[1.2] text-[#FAF8F4]">{s.title}</h3>
                  <p className="mt-1 text-[12px] leading-[1.4] text-[#FAF8F4]/80">{s.sub}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- signature edit ---------------- */}
      <section id="signature-edit" className="mx-auto max-w-[1360px] scroll-mt-20 border-t border-stone-800 px-5 py-16 md:px-12 md:py-24" aria-labelledby="h-sig">
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-14 lg:flex-row lg:items-end">
          <div><Kicker>Popular right now</Kicker><H2 id="h-sig">The Signature Edit</H2></div>
          <Link to="/shop" className="text-[14px] font-medium text-stone-50 underline-offset-4 hover:text-amber-500 hover:underline">View all {products.length} products →</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-12 lg:grid-cols-4">
          {signature.map((p) => {
            const tag = p.badge || (p.tags?.[0] ? tagLabel(p.tags[0]) : "");
            const spec = [p.light, p.water].filter(Boolean).join(" · ");
            const inBag = qtyOf(p.name);
            return (
              <article key={p.id || p.name} className="group flex flex-col">
                <div className="relative">
                  <Link to={`/shop?q=${encodeURIComponent(p.name.split(" (")[0])}#products`} className="relative block aspect-[4/5] w-full overflow-hidden rounded-[4px] border border-stone-800 bg-emerald-900" aria-label={`View ${p.name} in the shop`}>
                    <SmartImg src={p.image} alt="" tone={p.tint ? `${p.tint}22` : undefined} className="h-full w-full object-cover transition-transform duration-[650ms] group-hover:scale-[1.035]" />
                    {tag && <span className="absolute left-3 top-3 rounded-full bg-[#FAF8F4]/90 px-2.5 py-1 text-[11px] font-medium tracking-[0.02em] text-[#1C1F1A]">{tag}</span>}
                  </Link>
                  <button type="button" onClick={() => saved.toggle(p.name)} aria-pressed={saved.has(p.name)} aria-label={saved.has(p.name) ? `Remove ${p.name} from saved` : `Save ${p.name}`} className="absolute right-2.5 top-2.5 rounded-full bg-[#FAF8F4]/90 p-2 text-[#1C1F1A] transition-colors hover:bg-white">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill={saved.has(p.name) ? "#9E6346" : "none"} stroke={saved.has(p.name) ? "#9E6346" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1Z" /></svg>
                  </button>
                </div>
                <div className="flex flex-1 flex-col justify-between pt-3.5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[15px] font-medium leading-[1.35] text-stone-50 sm:text-[16px]">{p.name}</h3>
                      <span className="shrink-0 text-[14px] font-semibold tabular-nums text-stone-50 sm:text-[15px]">{p.price}</span>
                    </div>
                    {spec && <p className="mt-1 text-[12px] text-stone-300 sm:text-[13px]">{spec}</p>}
                  </div>
                  <button onClick={() => addToBag(p)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-[4px] bg-emerald-500 px-4 py-2.5 text-[13px] font-medium tracking-[0.02em] text-emerald-950 transition-colors hover:bg-emerald-800">
                    <span>{inBag ? `Add another (${inBag} in bag)` : "Add to Bag"}</span><span className="opacity-50">·</span><span className="tabular-nums">{p.price}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------------- room & care match ---------------- */}
      <section id="room-care-match" className="scroll-mt-20 border-y border-stone-800 bg-emerald-900 py-16 md:py-24" aria-labelledby="h-match">
        <div className="mx-auto max-w-[1360px] px-5 md:px-12">
          <div className="mb-10 max-w-[600px] md:mb-14"><Kicker>Guided selection</Kicker><H2 id="h-match">Match a plant to your light.</H2></div>
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="rounded-[4px] border border-stone-800 bg-white p-6 md:p-8 lg:col-span-6">
              <div className="border-b border-stone-800 pb-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-300">2-step plant match</div>
              <p className="mb-2.5 mt-6 text-[13px] font-medium text-stone-50">1. How much natural light does your spot get?</p>
              <div className="grid grid-cols-3 gap-2">
                {LIGHTS.map((o, i) => (
                  <button key={o.label} onClick={() => setLight(i)} aria-pressed={light === i} className={"rounded-[4px] border p-3 text-left text-[12px] font-medium leading-tight transition-colors " + (light === i ? "border-emerald-500 bg-emerald-500 text-emerald-950" : "border-stone-800 bg-emerald-950 text-stone-50 hover:border-stone-400")}>{o.label}</button>
                ))}
              </div>
              <p className="mb-2.5 mt-6 text-[13px] font-medium text-stone-50">2. How much time do you want to give it?</p>
              <div className="grid grid-cols-2 gap-2.5">
                {UPKEEP.map((o, i) => (
                  <button key={o.label} onClick={() => setUpkeep(i)} aria-pressed={upkeep === i} className={"rounded-[4px] border p-3.5 text-left transition-colors " + (upkeep === i ? "border-emerald-500 bg-emerald-500 text-emerald-950" : "border-stone-800 bg-emerald-950 text-stone-50 hover:border-stone-400")}>
                    <span className="block text-[13px] font-medium">{o.label}</span>
                    <span className={"mt-1 block text-[11px] leading-snug " + (upkeep === i ? "opacity-80" : "text-stone-300")}>{o.desc}</span>
                  </button>
                ))}
              </div>
              <p className="mt-6 text-[12px] leading-relaxed text-stone-400">General guidance from typical plant needs. Message us on WhatsApp with a photo of your spot and we'll confirm the best fit.</p>
            </div>

            <div className="rounded-[4px] border border-stone-800 bg-white p-6 md:p-8 lg:col-span-6">
              <p className="mb-4 text-[12px] font-medium text-stone-300">Matches for <b className="text-stone-50">{LIGHTS[light].label}</b> &amp; <b className="text-stone-50">{UPKEEP[upkeep].label}</b></p>
              {matches.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-stone-300">No exact match in the shop yet for that combination. <a className="font-semibold text-emerald-500 underline" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a>.</p>
              ) : (
                <div className="space-y-3">
                  {matches.map((p) => (
                    <div key={p.id || p.name} className="flex items-center justify-between gap-3 rounded-[4px] border border-stone-800 bg-emerald-950 p-2.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <SmartImg src={p.image} tone={p.tint ? `${p.tint}22` : undefined} className="h-14 w-12 shrink-0 rounded-[3px] object-cover" />
                        <div className="min-w-0">
                          <h3 className="truncate text-[13px] font-medium text-stone-50">{p.name}</h3>
                          <p className="truncate text-[11px] text-stone-300">{[p.light, p.water].filter(Boolean).join(" · ") || p.blurb}</p>
                          <span className="text-[12px] font-semibold tabular-nums text-stone-50">{p.price}</span>
                        </div>
                      </div>
                      <button onClick={() => addToBag(p)} className="shrink-0 rounded-[4px] bg-emerald-500 px-3 py-1.5 text-[12px] font-medium text-emerald-950 transition-colors hover:bg-emerald-800">+ Add</button>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-stone-800 pt-4">
                <span className="text-[12px] text-stone-300">Not sure about your balcony or placement?</span>
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[12px] font-semibold text-emerald-500 hover:text-amber-500">Ask us →</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- see it in your space ---------------- */}
      {spaceItems.length > 0 && <SeeItInYourSpace items={spaceItems} bagCount={bagCount} onAddToBag={(item) => addToBag(item.raw)} />}

      {/* ---------------- story ---------------- */}
      <section className="mx-auto max-w-[1360px] px-5 py-16 md:px-12 md:py-28" aria-labelledby="h-story">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] border border-stone-800 bg-emerald-900">
              <SmartImg src={MEDIA.story} alt="" className="h-full w-full object-cover" />
            </div>
          </div>
          <Reveal className="max-w-[540px] lg:col-span-6">
            <Kicker className="mb-3">Where the name comes from</Kicker>
            <h2 id="h-story" className="mb-6 font-serif text-[34px] font-medium leading-[1.12] tracking-[-0.015em] text-stone-50 md:text-[44px]">Named after the serpent who held up the earth.</h2>
            <p className="mb-5 text-[15px] leading-[1.7] text-stone-300 md:text-[16px]">In the story of the Samudra Manthan, <b className="font-semibold text-stone-50">Vasuki</b>, king of serpents, coiled himself around Mount Mandara and became the rope the gods and demons pulled to churn the ocean. What rose out of that churning was renewal itself.</p>
            <p className="mb-8 text-[15px] leading-[1.7] text-stone-300 md:text-[16px]">We borrowed the name because it's the same idea, at a smaller scale: a bare balcony turned green again.</p>
            <div className="mb-8 grid grid-cols-2 gap-6 border-y border-stone-800 py-6">
              <div><span className="block font-serif text-[28px] text-stone-50">1–3 days</span><span className="text-[13px] text-stone-300">Delivery within Lucknow</span></div>
              <div><span className="block font-serif text-[28px] text-stone-50">48 hours</span><span className="text-[13px] text-stone-300">To report a damaged plant for replacement</span></div>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/plant-walls" className="rounded-[4px] bg-emerald-500 px-6 py-3.5 text-[14px] font-medium text-emerald-950 transition-colors hover:bg-emerald-800">Explore garden services</Link>
              <Link to="/story" className="inline-flex items-center gap-2 text-[14px] font-medium text-stone-50 transition-colors hover:text-amber-500">Read our story <span aria-hidden="true">→</span></Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- three ways ---------------- */}
      <section className="border-y border-stone-800 bg-emerald-900 py-16 md:py-24" aria-labelledby="h-ways">
        <div className="mx-auto max-w-[1360px] px-5 md:px-12">
          <div className="mb-10 max-w-xl md:mb-12"><Kicker>What lives under one roof</Kicker><H2 id="h-ways">Three ways Vasukii shows up in your space.</H2></div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map((p) => (
              <Reveal key={p.title}>
                <div className="flex h-full flex-col rounded-[4px] border border-stone-800 bg-emerald-950 p-7 transition-colors hover:border-stone-400">
                  <span className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-500">{p.tag}</span>
                  <h3 className="mb-3 font-serif text-[24px] font-medium leading-tight text-stone-50">{p.title}</h3>
                  <p className="mb-6 flex-1 text-[14px] leading-relaxed text-stone-300">{p.body}</p>
                  <Link to={p.link} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-emerald-500 hover:text-amber-500">{p.linkLabel} →</Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- real customer stories (hidden until you add some) ---------------- */}
      {TESTIMONIALS.length > 0 && (
        <section className="mx-auto max-w-[1360px] px-5 py-16 md:px-12 md:py-24" aria-labelledby="h-homes">
          <div className="mb-10"><Kicker>Community</Kicker><H2 id="h-homes">In Lucknow homes</H2></div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TESTIMONIALS.map((t) => (
              <figure key={t.author} className="overflow-hidden rounded-[4px] border border-stone-800 bg-emerald-900">
                {t.image && <SmartImg src={t.image} className="aspect-[4/3] w-full object-cover" />}
                <figcaption className="p-5"><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-500">{t.location}</p><blockquote className="text-[13px] leading-[1.6] text-stone-50">“{t.quote}”</blockquote><p className="mt-3 text-[12px] text-stone-300">— {t.author}</p></figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ---------------- closing ---------------- */}
      <section className="px-5 py-20 text-center md:py-28">
        <div className="mx-auto max-w-xl">
          <Kicker>City-first, by design</Kicker>
          <Reveal><h2 className="mx-auto max-w-lg font-serif text-[32px] font-medium leading-[1.15] text-stone-50 md:text-[40px]">We're proving this in Lucknow before anywhere else.</h2></Reveal>
          <Reveal><p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-stone-300">No app yet, no big warehouse, just real orders, real gardeners, and real feedback from this city first. If it works here, it's built to travel.</p></Reveal>
          <Reveal className="mt-8 flex flex-wrap justify-center gap-4">
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="rounded-[4px] bg-emerald-500 px-6 py-3.5 text-[14px] font-medium text-emerald-950 transition-colors hover:bg-emerald-800">Message us on WhatsApp</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="rounded-[4px] border border-stone-800 px-6 py-3.5 text-[14px] font-medium text-stone-50 transition-colors hover:border-stone-50">See us on Instagram</a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
