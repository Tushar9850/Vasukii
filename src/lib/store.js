// Loads the catalogue. Uses Firestore when configured and seeded, otherwise the bundled catalog.json.
import { useEffect, useMemo, useState } from "react";
import staticCatalog from "../data/catalog.json";
import taxonomy from "../data/taxonomy.json";

const staticData = () => ({
  products: staticCatalog.products,
  categories: taxonomy.categories,
  collections: taxonomy.collections,
  options: taxonomy.options,
  source: "static",
});

const enrich = (d) => {
  const names = {};
  d.categories.forEach((c) => { names[c.slug] = c.name; });
  return { ...d, products: d.products.map((p) => (names[p.categorySlug] ? { ...p, category: names[p.categorySlug] } : p)) };
};

let cache = null;
let inflight = null;

export const TAXONOMY_OPTIONS = taxonomy.options;

export async function fetchCatalog({ force = false } = {}) {
  if (cache && !force) return cache;
  if (inflight && !force) return inflight;
  inflight = (async () => {
    const base = staticData();
    try {
      const { firebaseConfigured, db } = await import("./firebase.js");
      if (!firebaseConfigured || !db) return (cache = enrich(base));
      const { collection, getDocs, query, where } = await import("firebase/firestore");
      const [prodSnap, catSnap, colSnap] = await Promise.all([
        getDocs(query(collection(db, "products"), where("status", "==", "published"))),
        getDocs(collection(db, "categories")),
        getDocs(collection(db, "collections")),
      ]);
      if (prodSnap.empty) return (cache = enrich(base)); // not seeded yet: keep the bundled catalogue
      const products = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const categories = catSnap.empty ? base.categories : fromCategoryDocs(catSnap.docs.map((d) => ({ slug: d.id, ...d.data() })));
      const collections = colSnap.empty ? base.collections : colSnap.docs.map((d) => ({ slug: d.id, ...d.data() })).filter((c) => c.visible !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      return (cache = enrich({ products, categories, collections, options: base.options, source: "firebase" }));
    } catch (e) {
      console.warn("Catalogue: falling back to bundled data.", e?.message);
      return (cache = enrich(base));
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export const resetCatalogCache = () => { cache = null; };

// Firestore stores categories flat ({slug,name,kind,parent,visible,order}); the UI wants {slug,name,kind,subs[]}.
export function fromCategoryDocs(docs) {
  const vis = docs.filter((c) => c.visible !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return vis.filter((c) => !c.parent).map((c) => ({ ...c, subs: vis.filter((s) => s.parent === c.slug).map((s) => ({ slug: s.slug, name: s.name })) }));
}

export function useCatalog() {
  const [data, setData] = useState(() => cache || enrich(staticData()));
  const [loading, setLoading] = useState(!cache);
  useEffect(() => {
    let live = true;
    fetchCatalog().then((d) => { if (live) { setData(d); setLoading(false); } });
    return () => { live = false; };
  }, []);
  return useMemo(() => ({ ...data, loading }), [data, loading]);
}
