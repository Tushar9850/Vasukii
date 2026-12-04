import React, { useEffect, useMemo, useState } from "react";
import { Eyebrow, Reveal } from "../components/UI.jsx";
import { SHOP_TRUST, SHOP_INFO, SHOP_FAQ } from "../data.js";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { useCatalog } from "../lib/store.js";
import { useCart } from "../lib/cart.js";
import { useSaved } from "../lib/saved.js";
import { indexProduct, searchProducts, suggest, applyFilters, sortProducts, inCollection, isAvailable, priceOf } from "../lib/catalog.js";
import CategoryTiles from "../components/CategoryTiles.jsx";
import { FilterPanel, ActiveFilters, Pill, EMPTY_FILTERS, countActive } from "../components/ShopFilters.jsx";
import { WHATSAPP } from "../components/Nav.jsx";
import SEO, { SITE_URL } from "../components/SEO.jsx";
import { useT, expandQuery } from "../i18n.jsx";

const SITUATIONS = [
  { id: "low", k: "sLow", test: (p) => p.attrs?.sunlight?.includes("low-light") || /low/i.test(p.light || "") },
  { id: "pet", k: "sPet", test: (p) => p.petSafe === true },
  { id: "gift", k: "sGift", test: (p) => p.categorySlug === "combos-gifts" || (p.tags || []).includes("gifting") || /gift/i.test(p.name) },
  { id: "puja", k: "sPuja", test: (p) => (p.tags || []).includes("puja") },
  { id: "vastu", k: "sVastu", test: (p) => (p.tags || []).includes("vastu") || p.legacyCategory === "Lucky & Vastu" },
  { id: "under", k: "sUnder", test: (p) => priceOf(p) <= 199 },
];

const priceNum = (p) => Number((p || "").replace(/[^\d]/g, "")) || 0;
const inr = (n) => "₹" + n.toLocaleString("en-IN");
const FREE_DELIVERY_ABOVE = 399;
const DELIVERY_FEE = 75;

const shopJsonLd = (PRODUCTS) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Vasukii Plant & Pot Shop",
  itemListElement: PRODUCTS.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Product",
      name: p.name,
      description: p.blurb,
      category: p.category,
      ...(p.image ? { image: `${SITE_URL}${p.image}` } : {}),
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: String(priceOf(p)),
        availability: isAvailable(p) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        areaServed: "Lucknow",
      },
    },
  })),
});

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: SHOP_FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

function Chip({ children, tone = "default" }) {
  const tones = {
    default: "bg-stone-900/5 text-stone-300",
    good: "bg-emerald-400/15 text-emerald-800",
    warn: "bg-amber-500/15 text-amber-300",
  };
  return (
    <span className={`inline-block rounded-md px-2.5 py-1 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

function ProductCard({ product, onAdd, qty, saved, onSave }) {
  const { t } = useT();
  const message = encodeURIComponent(`Hi Vasukii! I'd like to know more about: ${product.name} (${product.price}).`);
  const available = isAvailable(product);
  return (
    <Reveal>
      <article className="group relative flex h-full flex-col">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] border border-stone-800" style={{ backgroundColor: (product.tint || "#2f855a") + "22" }}>
          {product.image ? (
            <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-[650ms] group-hover:scale-[1.035]" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
              <div className="h-12 w-12 rounded-full" style={{ backgroundColor: product.tint }}></div>
              <span className="text-xs text-stone-400">{t("noPhoto")}</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => onSave(product.name)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            className="absolute right-2.5 top-2.5 rounded-full bg-[#FAF8F4]/90 p-2 text-[#1C1F1A] transition-colors hover:bg-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill={saved ? "#9E6346" : "none"} stroke={saved ? "#9E6346" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1Z" /></svg>
          </button>
          {product.badge && (
            <span className="absolute left-3 top-3 rounded-full bg-[#FAF8F4]/92 px-2.5 py-1 text-[11px] font-medium tracking-[0.02em] text-[#1C1F1A]">{product.badge}</span>
          )}
        </div>

        <div className="flex flex-1 flex-col pt-3.5">
          <span className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-500">{product.category}</span>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-medium leading-[1.35] text-stone-50 sm:text-[16px]">{product.name}</h3>
            <span className="shrink-0 text-[14px] font-semibold tabular-nums text-stone-50 sm:text-[15px]">{product.price}</span>
          </div>
          <p className="mb-3 mt-1.5 text-[13px] leading-relaxed text-stone-300">{product.blurb}</p>

          {(product.light || product.water || product.size || product.drainage || product.level) && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {product.level && <Chip>{product.level}</Chip>}
              {product.light && <Chip>☀ {product.light}</Chip>}
              {product.water && <Chip>💧 {product.water}</Chip>}
              {product.size && <Chip>Size: {product.size}</Chip>}
              {product.drainage && <Chip>{product.drainage}</Chip>}
              {product.petSafe === true && <Chip tone="good">Pet-safe</Chip>}
              {product.petSafe === false && <Chip tone="warn">Toxic to pets</Chip>}
            </div>
          )}

          <div className="mt-auto">
            <p className="mb-2.5 text-[11px] text-stone-400">{available ? "● In stock · Lucknow" : "○ Out of stock"}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onAdd(product)}
                disabled={!available}
                className="flex-1 rounded-[4px] bg-emerald-500 px-4 py-2.5 text-[13px] font-medium tracking-[0.02em] text-emerald-950 transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {qty > 0 ? `${t("addMore")} (${qty} ${t("inBasket")})` : t("add")}
              </button>
              <a
                href={`${WHATSAPP}?text=${message}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[4px] border border-stone-800 px-4 py-2.5 text-[13px] font-medium text-stone-50 transition-colors hover:border-stone-50"
              >
                {t("ask")}
              </a>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function Basket({ items, onClose, onQty, onRemove, onClear }) {
  const { t } = useT();
  const [giftMsg, setGiftMsg] = useState("");
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [note, setNote] = useState("");

  const subtotal = items.reduce((t, i) => t + priceNum(i.price) * i.qty, 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_ABOVE || subtotal === 0 ? 0 : DELIVERY_FEE;
  const delivery = deliveryFee === 0 ? t("free") : inr(deliveryFee);
  const total = subtotal + deliveryFee;

  const orderText = encodeURIComponent(
    `Hi Vasukii! I'd like to place an order:\n\n` +
      items.map((i) => `• ${i.name} × ${i.qty} — ${inr(priceNum(i.price) * i.qty)}`).join("\n") +
      `\n\nSubtotal: ${inr(subtotal)}\nDelivery: ${delivery}\nTotal: ${inr(total)}` +
      `\n\nName: ${name || "—"}\nDelivery area (Lucknow): ${area || "—"}` +
      (giftMsg ? `\nGift message: ${giftMsg}` : "") +
      (note ? `\nNote: ${note}` : "")
  );

  const input =
    "w-full rounded-lg border border-stone-900/15 bg-emerald-950/60 px-3 py-2 text-sm text-stone-50 placeholder-stone-500 focus:border-emerald-400 focus:outline-none";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-stone-900/10 bg-emerald-950 p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Your basket"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-stone-50">{t("yourBasket")}</h2>
          <button onClick={onClose} aria-label="Close basket" className="text-2xl text-stone-300 hover:text-stone-50">×</button>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-stone-300">Your basket is empty. Add a few plants to get started.</p>
        ) : (
          <>
            <ul className="-mr-2 flex-1 space-y-3 overflow-y-auto pr-2">
              {items.map((i) => (
                <li key={i.name} className="rounded-xl border border-stone-900/10 bg-emerald-900/40 p-3">
                  <div className="flex justify-between gap-3">
                    <p className="text-sm font-medium text-stone-50">{i.name}</p>
                    <span className="text-sm text-emerald-700">{inr(priceNum(i.price) * i.qty)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button onClick={() => onQty(i.name, i.qty - 1)} className="h-7 w-7 rounded-[4px] border border-stone-900/20 text-stone-100" aria-label="Decrease quantity">−</button>
                      <span className="w-5 text-center text-sm text-stone-50">{i.qty}</span>
                      <button onClick={() => onQty(i.name, i.qty + 1)} className="h-7 w-7 rounded-[4px] border border-stone-900/20 text-stone-100" aria-label="Increase quantity">+</button>
                    </div>
                    <button onClick={() => onRemove(i.name)} className="text-xs text-stone-400 hover:text-amber-300">{t("remove")}</button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-stone-900/10 pt-4">
              <input className={input} placeholder={t("name")} value={name} onChange={(e) => setName(e.target.value)} />
              <input className={input} placeholder={t("area")} value={area} onChange={(e) => setArea(e.target.value)} />
              <input className={input} placeholder={t("gift")} value={giftMsg} onChange={(e) => setGiftMsg(e.target.value)} />
              <input className={input} placeholder={t("note")} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>

            <div className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between text-stone-300"><span>{t("subtotal")}</span><span>{inr(subtotal)}</span></div>
              <div className="flex justify-between text-stone-300"><span>{t("delivery")}</span><span>{delivery}</span></div>
              <div className="flex justify-between font-semibold text-stone-50"><span>{t("total")}</span><span>{inr(total)}</span></div>
              <p className="pt-1 text-xs text-stone-400">
                {t("deliveryNote", inr(DELIVERY_FEE), inr(FREE_DELIVERY_ABOVE))}
              </p>
            </div>

            <a
              href={`${WHATSAPP}?text=${orderText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 block rounded-[4px] bg-emerald-500 px-6 py-3.5 text-center text-sm font-semibold text-emerald-950"
            >
              {t("send")}
            </a>
            <button onClick={onClear} className="mt-2 text-xs text-stone-400 hover:text-stone-200">{t("clear")}</button>
          </>
        )}
      </aside>
    </div>
  );
}

export default function Shop() {
  const { t } = useT();
  const { products: PRODUCTS, categories, collections, options, loading } = useCatalog();
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") || "";
  const sub = params.get("sub") || "";
  const colSlug = params.get("col") || "";
  const setParam = (k, v) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v); else n.delete(k);
    if (k === "cat") n.delete("sub");
    setParams(n, { replace: true });
  };
  const [situation, setSituation] = useState(null);
  const [query, setQuery] = useState(params.get("q") || "");
  const [sort, setSort] = useState("featured");
  const [petSafeOnly, setPetSafeOnly] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [limit, setLimit] = useState(24);
  const { cart, add: addToCart0, setQty, remove: removeItem, clear: clearCart, count, qtyOf } = useCart();
  const { ids: savedIds, toggle: toggleSave } = useSaved();
  const savedOnly = params.get("saved") === "1";
  const [open, setOpen] = useState(params.get("bag") === "1");
  const addToCart = (p) => { addToCart0(p); setOpen(true); };

  const catNames = useMemo(() => {
    const m = {};
    categories.forEach((c) => { m[c.slug] = c.name; (c.subs || []).forEach((x) => { m[x.slug] = x.name; }); });
    return m;
  }, [categories]);
  const indexes = useMemo(() => new Map(PRODUCTS.map((p) => [p.id || p.name, indexProduct(p, catNames)])), [PRODUCTS, catNames]);
  const activeCat = categories.find((c) => c.slug === cat);
  const activeCol = collections.find((c) => c.slug === colSlug);

  // category / collection counts (collections with no products stay hidden)
  const catCount = useMemo(() => {
    const m = {};
    PRODUCTS.forEach((p) => { m[p.categorySlug] = (m[p.categorySlug] || 0) + 1; if (p.subcategorySlug) m[p.subcategorySlug] = (m[p.subcategorySlug] || 0) + 1; });
    return m;
  }, [PRODUCTS]);
  const colCount = useMemo(() => Object.fromEntries(collections.map((c) => [c.slug, PRODUCTS.filter((p) => inCollection(p, c)).length])), [PRODUCTS, collections]);

  const visible = useMemo(() => {
    const sit = SITUATIONS.find((x) => x.id === situation);
    let list = PRODUCTS.filter((p) => {
      if (cat && p.categorySlug !== cat) return false;
      if (sub && p.subcategorySlug !== sub) return false;
      if (activeCol && !inCollection(p, activeCol)) return false;
      if (sit && !sit.test(p)) return false;
      if (petSafeOnly && p.petSafe !== true) return false;
      if (savedOnly && !savedIds.includes(p.name)) return false;
      return true;
    });
    if (query.trim()) list = searchProducts(list, indexes, query);
    list = applyFilters(list, filters);
    if (sort !== "featured") list = sortProducts(list, sort);
    return list;
  }, [PRODUCTS, indexes, cat, sub, activeCol, situation, petSafeOnly, savedOnly, savedIds, query, filters, sort]);

  useEffect(() => { setLimit(24); }, [cat, sub, colSlug, situation, petSafeOnly, query, filters, sort]);
  const suggestions = useMemo(() => suggest(PRODUCTS, query), [PRODUCTS, query]);
  const shopLd = useMemo(() => shopJsonLd(PRODUCTS), [PRODUCTS]);
  const nActive = countActive(filters);
  const browseMode = !cat && !colSlug && !savedOnly && !query.trim() && !situation && !petSafeOnly && nActive === 0;
  const plantCats = categories.filter((c) => c.kind !== "supply" && catCount[c.slug] > 0);
  const supplyCats = categories.filter((c) => c.kind === "supply" && catCount[c.slug] > 0);
  const location = useLocation();
  useEffect(() => {
    const id = location.hash.replace("#", "");
    if (id) setTimeout(() => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); if (id === "search") document.getElementById("shop-search")?.focus(); }, 80);
  }, [location.hash, location.search]);
  const resetAll = () => { setParams({}, { replace: true }); setQuery(""); setPetSafeOnly(false); setSituation(null); setFilters(EMPTY_FILTERS); };

  const select =
    "rounded-[4px] border border-stone-900/15 bg-emerald-950 px-4 py-2 text-xs font-medium text-stone-200 focus:border-emerald-400 focus:outline-none";

  return (
    <>
      <SEO
        title="Shop Plants, Pots, Soil & Garden Tools Online"
        description="Fragrant, lucky & Vastu, medicinal, indoor air-purifying, flowering, fruit and bonsai plants — plus pots, soil, fertilizers, seeds, tools and combos, delivered in Lucknow."
        path="/shop"
        jsonLd={[shopLd, FAQ_JSON_LD]}
      />

      <header className="relative overflow-hidden px-6 pb-10 pt-20 sm:pt-24">
        <div className="relative mx-auto max-w-3xl text-center">
          <Eyebrow>Plants &amp; pots</Eyebrow>
          <h1 className="mx-auto mt-6 max-w-2xl font-serif text-4xl font-semibold leading-tight text-stone-50 sm:text-5xl">
            A small, honest catalog — growing as demand proves itself.
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-stone-300">
            Fill your basket and send it to us on WhatsApp — there's no online payment yet. Every
            order is confirmed by a real person before it's sourced.
          </p>
        </div>
      </header>

      <section className="px-6 pb-10">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 lg:grid-cols-4">
          {SHOP_TRUST.map((t) => (
            <div key={t.title} className="rounded-xl border border-stone-900/10 bg-emerald-900/30 p-4">
              <p className="text-sm font-semibold text-emerald-800">{t.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-stone-300">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {browseMode ? (
        <section id="categories" className="scroll-mt-24 px-6 pb-10">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-5 text-center font-serif text-2xl font-semibold text-stone-50 sm:text-3xl">Shop by category</h2>
            <CategoryTiles categories={plantCats} counts={catCount} products={PRODUCTS} onPick={(slug) => setParam("cat", slug)} />
            {supplyCats.length > 0 && (
              <>
                <h2 className="mb-4 mt-10 text-center font-serif text-xl font-semibold text-stone-50">Pots, soil &amp; garden supplies</h2>
                <CategoryTiles compact categories={supplyCats} counts={catCount} products={PRODUCTS} onPick={(slug) => setParam("cat", slug)} cols="md:grid-cols-5" />
              </>
            )}
          </div>
        </section>
      ) : activeCat ? (
        <section id="categories" className="scroll-mt-24 px-6 pb-6">
          <div className="mx-auto max-w-5xl text-center">
            <button onClick={() => setParam("cat", "")} className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">← All categories</button>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-stone-50">{activeCat.name}</h2>
            <p className="mt-1 text-xs text-stone-400">{catCount[cat] || 0} products</p>
            {(activeCat.subs || []).some((x) => catCount[x.slug] > 0) && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Pill tone="solid" active={!sub} onClick={() => setParam("sub", "")}>All {activeCat.name}</Pill>
                {activeCat.subs.filter((x) => catCount[x.slug] > 0).map((x) => (
                  <Pill key={x.slug} tone="solid" active={sub === x.slug} onClick={() => setParam("sub", sub === x.slug ? "" : x.slug)} count={catCount[x.slug]}>{x.name}</Pill>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : null}

      <section id="search" className="scroll-mt-24 px-6 pb-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-3">
          <input
            id="shop-search"
            type="search"
            list="shop-suggestions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            aria-label="Search the shop"
            className="w-full max-w-xs rounded-[4px] border border-stone-900/15 bg-emerald-950 px-4 py-2 text-sm text-stone-50 placeholder-stone-500 focus:border-emerald-400 focus:outline-none"
          />
          <datalist id="shop-suggestions">
            {suggestions.map((s2) => <option key={s2.id || s2.label} value={s2.label}>{s2.via}</option>)}
          </datalist>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={select} aria-label="Sort products">
            <option value="featured">{query.trim() ? "Sort: Best match" : "Sort: Featured"}</option>
            <option value="low">Price: Low to high</option>
            <option value="high">Price: High to low</option>
            <option value="az">Name: A to Z</option>
            <option value="new">New arrivals first</option>
          </select>
          <button
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={select + " cursor-pointer"}
          >
            Filters{nActive ? ` (${nActive})` : ""} {showFilters ? "▴" : "▾"}
          </button>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-300">
            <input type="checkbox" checked={petSafeOnly} onChange={(e) => setPetSafeOnly(e.target.checked)} className="accent-emerald-500" />
            Pet-safe only
          </label>
        </div>
        {showFilters && <FilterPanel products={PRODUCTS} options={options} f={filters} setF={setFilters} />}
        <ActiveFilters
          f={filters}
          setF={setFilters}
          options={options}
          extra={[
            ...(activeCat ? [{ label: activeCat.name, remove: () => setParam("cat", "") }] : []),
            ...(sub ? [{ label: catNames[sub] || sub, remove: () => setParam("sub", "") }] : []),
            ...(activeCol ? [{ label: activeCol.name, remove: () => setParam("col", "") }] : []),
            ...(savedOnly ? [{ label: "Saved items", remove: () => setParam("saved", "") }] : []),
          ]}
        />
      </section>

      <section className="px-6 pb-3">
        <p className="mb-2 text-center text-xs text-stone-400">{t("shopFor")}</p>
        <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-2.5">
          {SITUATIONS.map((x) => (
            <button
              key={x.id}
              onClick={() => setSituation(situation === x.id ? null : x.id)}
              aria-pressed={situation === x.id}
              className={
                "min-h-10 rounded-[4px] border px-4 py-2 text-xs font-medium transition-colors " +
                (situation === x.id ? "border-emerald-600 bg-emerald-600 text-white" : "border-stone-900/15 text-stone-200 hover:border-stone-900/30")
              }
            >
              {t(x.k)}
            </button>
          ))}
        </div>
      </section>

      <section className="px-6 pb-3">
        <p className="mb-2 text-center text-xs text-stone-400">Collections</p>
        <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-2.5">
          {collections.filter((c) => colCount[c.slug] > 0 && c.slug !== "all-plants").map((c) => (
            <Pill key={c.slug} tone="solid" active={colSlug === c.slug} onClick={() => setParam("col", colSlug === c.slug ? "" : c.slug)} count={colCount[c.slug]}>
              {c.name}
            </Pill>
          ))}
        </div>
      </section>

      <section id="products" className="scroll-mt-24 px-6 pb-8">
        <p className="mt-4 text-center text-xs text-stone-400" aria-live="polite">
          {loading ? "Loading…" : `Showing ${Math.min(limit, visible.length)} of ${visible.length} products`}
        </p>
        {!browseMode && !cat && (
          <p className="mt-2 text-center"><button onClick={resetAll} className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">← Browse all categories</button></p>
        )}
      </section>

      <section className="px-6 pb-24">
        {visible.length === 0 ? (
          <div className="mx-auto max-w-md text-center">
            <p className="text-stone-300">No products match your filters.</p>
            <button
              onClick={resetAll}
              className="mt-4 rounded-[4px] border border-stone-900/20 px-5 py-2 text-xs font-semibold text-stone-200"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.slice(0, limit).map((product) => (
              <ProductCard key={product.id || product.name} product={product} onAdd={addToCart} qty={qtyOf(product.name)} saved={savedIds.includes(product.name)} onSave={toggleSave} />
            ))}
          </div>
        )}
        {visible.length > limit && (
          <div className="mt-8 text-center">
            <button onClick={() => setLimit((n) => n + 24)} className="rounded-[4px] border border-stone-900/20 px-6 py-2.5 text-xs font-semibold text-stone-200 hover:border-stone-900/40">
              Show more ({visible.length - limit} left)
            </button>
          </div>
        )}
      </section>

      <section className="border-t border-stone-900/10 px-6 py-16">
        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2">
          {SHOP_INFO.map((i) => (
            <Reveal key={i.title}>
              <div className="h-full rounded-2xl border border-stone-900/10 bg-emerald-900/30 p-6">
                <h3 className="font-serif text-lg font-semibold text-stone-50">{i.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-300">{i.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-6 pb-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-6 text-center font-serif text-2xl font-semibold text-stone-50 sm:text-3xl">
            Shop questions, answered
          </h2>
          <div className="space-y-3">
            {SHOP_FAQ.map((f) => (
              <details key={f.q} className="group rounded-xl border border-stone-900/10 bg-emerald-900/30 p-4">
                <summary className="cursor-pointer text-sm font-medium text-stone-50">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-stone-300">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-stone-900/10 px-6 py-20 text-center">
        <Reveal>
          <h2 className="mx-auto max-w-md font-serif text-2xl font-semibold text-stone-50 sm:text-3xl">
            Looking for something not listed here?
          </h2>
        </Reveal>
        <Reveal>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-300">
            Tell us what you're after — if there's enough interest, it's how new products end up
            in this catalog.
          </p>
        </Reveal>
        <Reveal className="mt-7 flex justify-center">
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[4px] bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-emerald-950 transition-transform hover:-translate-y-0.5"
          >
            Request it on WhatsApp →
          </a>
        </Reveal>
      </section>

      {/* floating basket button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-5 z-40 flex items-center gap-2 rounded-[4px] bg-amber-500 px-5 py-3 text-sm font-semibold text-emerald-950 shadow-lg"
        aria-label="Open basket"
      >
        Basket
        <span className="rounded-full bg-emerald-950 px-2 py-0.5 text-xs text-amber-300">{count}</span>
      </button>

      {open && (
        <Basket items={cart} onClose={() => setOpen(false)} onQty={setQty} onRemove={removeItem} onClear={clearCart} />
      )}
    </>
  );
}
