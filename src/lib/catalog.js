// Catalogue helpers: search (names, botanical, synonyms, Hindi), filters, collections, sorting.
import { expandQuery } from "../i18n.jsx";

export const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

export const priceNum = (p) => Number(String(p ?? "").replace(/[^\d]/g, "")) || 0;
export const priceOf = (p) => (typeof p.priceNum === "number" ? p.priceNum : priceNum(p.price));

export const isAvailable = (p) => (typeof p.stock === "number" ? p.stock > 0 : p.available !== false);

/* ------------------------------- collections ------------------------------- */
export function matchesRule(p, r = {}) {
  if (!Object.keys(r).length) return false;
  if (r.type && p.type !== r.type) return false;
  if (r.badge && p.badge !== r.badge) return false;
  if (r.flag && !p[r.flag]) return false;
  if (r.category && p.categorySlug !== r.category) return false;
  if (r.petSafe !== undefined && p.petSafe !== r.petSafe) return false; // only owner-verified petSafe is used
  if (r.tagsAny && !r.tagsAny.some((t) => (p.tags || []).includes(t))) return false;
  if (r.attr) {
    for (const k of Object.keys(r.attr)) {
      const v = p.attrs?.[k];
      const arr = Array.isArray(v) ? v : v ? [v] : [];
      if (!r.attr[k].some((x) => arr.includes(x))) return false;
    }
  }
  return true;
}
export const inCollection = (p, col) =>
  col.type === "manual" ? (col.productIds || []).includes(p.id) : matchesRule(p, col.rule);

/* --------------------------------- search ---------------------------------- */
const GENERIC = new Set(["plant", "plants", "pauda", "paudha", "पौधा", "पौधे"]);

function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    let best = dp[0];
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
      best = Math.min(best, dp[j]);
    }
    if (best > max) return max + 1;
  }
  return dp[b.length];
}

// Pre-computed, normalised search fields for one product.
export function indexProduct(p, catNames = {}) {
  const f = (arr) => (arr || []).map(norm).filter(Boolean);
  const strong = f([p.name, p.commonName, p.botanicalName, ...(p.synonyms || []), ...(p.hindiNames || []), ...(p.searchKeywords || [])]);
  const weak = f([...(p.tags || []), catNames[p.categorySlug], catNames[p.subcategorySlug], p.legacyCategory, p.blurb]);
  const words = [...new Set(strong.flatMap((s) => s.split(" ")))];
  return { strong, weak, words, name: norm(p.name) };
}

function scoreTokens(ix, tokens, strict = false) {
  let total = 0;
  for (const tok of tokens) {
    let best = 0;
    for (const s of ix.strong) {
      if (s === tok) best = Math.max(best, 100);
      else if (strict) { if (s.split(" ").includes(tok)) best = Math.max(best, 75); } // alias expansions: whole words only
      else if (s.startsWith(tok)) best = Math.max(best, 80);
      else if (s.includes(" " + tok)) best = Math.max(best, 70);
      else if (s.includes(tok)) best = Math.max(best, 55);
    }
    if (!best) for (const w of ix.weak) if (strict ? w.split(" ").includes(tok) : w.includes(tok)) { best = 20; break; }
    if (!best && !strict && tok.length >= 5) {
      const max = tok.length >= 8 ? 2 : 1; // typo tolerance
      for (const w of ix.words) if (w.length >= 5 && lev(tok, w, max) <= max) { best = 35; break; }
    }
    if (!best) {
      if (GENERIC.has(tok)) continue; // "plant" etc. are optional words
      return 0;
    }
    total += best;
  }
  return total;
}

export function searchProducts(products, indexes, query) {
  const q = norm(query);
  if (!q) return products;
  const variants = [[q, false]];
  const exp = norm(expandQuery(q));
  if (exp !== q) variants.push([exp.replace(q, "").trim(), true]); // only the alias words, matched as whole words
  const scored = [];
  for (const p of products) {
    const ix = indexes.get(p.id) || indexes.get(p.name);
    let s = 0;
    for (const [v, strict] of variants) {
      const t = v.split(" ").filter(Boolean);
      if (t.length) s = Math.max(s, scoreTokens(ix, t, strict));
    }
    if (ix.name === q) s += 200;
    else if (ix.name.startsWith(q)) s += 60;
    if (s > 0) scored.push([s, p]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

export function suggest(products, query, limit = 6) {
  const q = norm(query);
  if (q.length < 2) return [];
  const out = [];
  for (const p of products) {
    const hit = [p.name, p.commonName, p.botanicalName, ...(p.synonyms || []), ...(p.hindiNames || [])].find((x) => norm(x).includes(q));
    if (hit) out.push({ id: p.id, label: p.name, via: norm(hit) === norm(p.name) ? "" : hit });
    if (out.length >= limit) break;
  }
  return out;
}

/* --------------------------------- filters --------------------------------- */
export const EMPTY_FILTERS = { env: [], sun: [], maint: [], water: [], size: [], habit: [], place: [], minPrice: "", maxPrice: "", avail: "" };

export function applyFilters(list, f) {
  const any = (val, sel) => !sel.length || (Array.isArray(val) ? val.some((x) => sel.includes(x)) : sel.includes(val));
  return list.filter((p) => {
    const a = p.attrs || {};
    if (f.env.length && !(a.environment === "both" ? true : f.env.includes(a.environment))) return false;
    if (!any(a.sunlight || [], f.sun)) return false;
    if (!any(a.maintenance, f.maint)) return false;
    if (!any(a.watering, f.water)) return false;
    if (!any(a.size, f.size)) return false;
    if (!any(a.growthHabit, f.habit)) return false;
    if (!any(a.placement || [], f.place)) return false;
    const price = priceOf(p);
    if (f.minPrice !== "" && price < Number(f.minPrice)) return false;
    if (f.maxPrice !== "" && price > Number(f.maxPrice)) return false;
    if (f.avail === "in" && !isAvailable(p)) return false;
    if (f.avail === "out" && isAvailable(p)) return false;
    return true;
  });
}

export function sortProducts(list, sort) {
  const l = [...list];
  if (sort === "low") l.sort((a, b) => priceOf(a) - priceOf(b));
  else if (sort === "high") l.sort((a, b) => priceOf(b) - priceOf(a));
  else if (sort === "az") l.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "new") l.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
  return l;
}

export const countActive = (f) =>
  ["env", "sun", "maint", "water", "size", "habit", "place"].reduce((n, k) => n + f[k].length, 0) +
  (f.minPrice !== "" ? 1 : 0) + (f.maxPrice !== "" ? 1 : 0) + (f.avail ? 1 : 0);
