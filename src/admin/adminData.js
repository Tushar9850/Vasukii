// All admin reads/writes. Security is enforced by firestore.rules / storage.rules (server side),
// not by this client code. Every write below fails for anyone who is not the configured admin.
import { db, storage } from "../lib/firebase.js";
import {
  collection, doc, getDoc, getDocs, setDoc, deleteDoc, query, where, orderBy, limit, startAfter,
  getCountFromServer, writeBatch,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import staticCatalog from "../data/catalog.json";
import taxonomy from "../data/taxonomy.json";

export const LOW_STOCK = 5;
export const slugify = (s) => String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const clean = (o) => JSON.parse(JSON.stringify(o)); // Firestore rejects undefined
const now = () => Date.now();
export const formatPrice = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

/* ------------------------------- categories -------------------------------- */
export async function listCategories() {
  const snap = await getDocs(collection(db, "categories"));
  return snap.docs.map((d) => ({ slug: d.id, ...d.data() })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}
export async function saveCategory(c, isNew) {
  const slug = isNew ? slugify(c.name) : c.slug;
  if (!slug) throw new Error("Name is required");
  if (isNew && (await getDoc(doc(db, "categories", slug))).exists()) throw new Error(`A category "${slug}" already exists`);
  if (c.parent === slug) throw new Error("A category cannot be its own parent");
  await setDoc(doc(db, "categories", slug), clean({ name: c.name.trim(), kind: c.kind || "plant", parent: c.parent || "", description: c.description || "", imageUrl: c.imageUrl || "", visible: c.visible !== false, order: Number(c.order) || 0 }));
  return slug;
}
export async function deleteCategory(slug) {
  const inUse = (await getCountFromServer(query(collection(db, "products"), where("categorySlug", "==", slug)))).data().count
    + (await getCountFromServer(query(collection(db, "products"), where("subcategorySlug", "==", slug)))).data().count;
  if (inUse) throw new Error(`${inUse} product(s) still use this category. Move them first.`);
  const kids = (await getCountFromServer(query(collection(db, "categories"), where("parent", "==", slug)))).data().count;
  if (kids) throw new Error("This category still has subcategories. Delete or move them first.");
  await deleteDoc(doc(db, "categories", slug));
}

/* ----------------------------------- tags ---------------------------------- */
export async function listTags() {
  const snap = await getDocs(collection(db, "tags"));
  return snap.docs.map((d) => ({ slug: d.id, ...d.data() })).sort((a, b) => a.name.localeCompare(b.name));
}
// "Low Maintenance", "Low-maintenance" and "low maintenance" all become the slug low-maintenance, so duplicates can't happen.
export async function saveTag(name, slugIn) {
  const slug = slugIn || slugify(name);
  if (!slug) throw new Error("Name is required");
  if (!slugIn && (await getDoc(doc(db, "tags", slug))).exists()) throw new Error(`Tag "${slug}" already exists (names are matched ignoring case, spaces and hyphens)`);
  await setDoc(doc(db, "tags", slug), { name: name.trim() });
  return slug;
}
export async function tagUsage(slug) {
  return (await getCountFromServer(query(collection(db, "products"), where("tags", "array-contains", slug)))).data().count;
}
export async function deleteTag(slug) {
  const n = await tagUsage(slug);
  if (n) throw new Error(`${n} product(s) still use this tag. Remove it from them first.`);
  await deleteDoc(doc(db, "tags", slug));
}

/* ------------------------------- collections ------------------------------- */
export async function listCollections() {
  const snap = await getDocs(collection(db, "collections"));
  return snap.docs.map((d) => ({ slug: d.id, ...d.data() })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}
export async function saveCollection(c, isNew) {
  const slug = isNew ? slugify(c.name) : c.slug;
  if (!slug) throw new Error("Name is required");
  if (isNew && (await getDoc(doc(db, "collections", slug))).exists()) throw new Error(`Collection "${slug}" already exists`);
  const base = { name: c.name.trim(), type: c.type, visible: c.visible !== false, order: Number(c.order) || 0 };
  await setDoc(doc(db, "collections", slug), clean(c.type === "manual" ? { ...base, productIds: c.productIds || [] } : { ...base, rule: c.rule || {} }));
}
export const deleteCollection = (slug) => deleteDoc(doc(db, "collections", slug));

/* --------------------------------- products -------------------------------- */
const PAGE = 40;
export async function listProducts({ after = null, prefix = "" } = {}) {
  const col = collection(db, "products");
  const q = prefix
    ? query(col, orderBy("nameLower"), where("nameLower", ">=", prefix.toLowerCase()), where("nameLower", "<=", prefix.toLowerCase() + "\uf8ff"), limit(PAGE))
    : after
      ? query(col, orderBy("nameLower"), startAfter(after), limit(PAGE))
      : query(col, orderBy("nameLower"), limit(PAGE));
  const snap = await getDocs(q);
  return { items: snap.docs.map((d) => ({ id: d.id, ...d.data() })), last: snap.docs[snap.docs.length - 1] || null, more: snap.docs.length === PAGE };
}

export async function nextProductId() {
  const snap = await getDocs(query(collection(db, "products"), where("id", ">=", "VK-"), where("id", "<=", "VK-\uf8ff")));
  const max = snap.docs.reduce((m, d) => Math.max(m, parseInt(String(d.data().id).slice(3), 10) || 0), 0);
  return "VK-" + String(max + 1).padStart(4, "0");
}

export function buildProductDoc(f, cats) {
  const priceNum = Math.max(0, Math.round(Number(f.priceNum) || 0));
  const cat = cats.find((c) => c.slug === f.categorySlug);
  const list = (v) => (Array.isArray(v) ? v : String(v || "").split(/[,|\n]/)).map((x) => String(x).trim()).filter(Boolean);
  const attrs = { ...f.attrs };
  const doc_ = {
    ...f,
    priceNum,
    price: formatPrice(priceNum),
    slug: f.slug || slugify(f.name),
    nameLower: f.name.trim().toLowerCase(),
    name: f.name.trim(),
    category: cat?.name || f.category || "",
    synonyms: list(f.synonyms),
    hindiNames: list(f.hindiNames),
    searchKeywords: list(f.searchKeywords),
    tags: list(f.tags),
    stock: f.stock === "" || f.stock === null || f.stock === undefined ? null : Math.max(0, Math.round(Number(f.stock))),
    updatedAt: now(),
    createdAt: f.createdAt || now(),
  };
  if (f.type === "plant") doc_.attrs = attrs; else delete doc_.attrs;
  const hs = Array.isArray(f.heightCm) ? f.heightCm.map(Number).filter((n) => n > 0) : [];
  if (hs.length) doc_.heightCm = [Math.min(...hs), Math.max(...hs)]; else delete doc_.heightCm; // plant height in cm, used by "See it in your space"
  delete doc_.petSafeInput;
  if (doc_.petSafe === "" || doc_.petSafe === "unknown") delete doc_.petSafe;
  return clean(doc_);
}
export async function saveProduct(f, cats) {
  if (!f.name?.trim()) throw new Error("Product name is required");
  if (!f.categorySlug) throw new Error("Choose a primary category");
  const id = f.id || (await nextProductId());
  const d = buildProductDoc({ ...f, id }, cats);
  await setDoc(doc(db, "products", id), d);
  return d;
}
export async function deleteProduct(id) {
  await deleteDoc(doc(db, "products", id));
}
export async function uploadImage(productId, file, folder = "products") {
  if (!storage) throw new Error("Firebase Storage is not configured (VITE_FIREBASE_STORAGE_BUCKET).");
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Use a JPG, PNG or WebP image.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Image is larger than 5 MB.");
  const r = ref(storage, `${folder}/${productId}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${file.type.split("/")[1]}`);
  await uploadBytes(r, file, { contentType: file.type });
  return getDownloadURL(r);
}

/* -------------------------------- dashboard -------------------------------- */
export async function dashboardStats() {
  const P = collection(db, "products");
  const c = async (q) => (await getCountFromServer(q)).data().count;
  const [total, published, draft, out, low, cats, recent] = await Promise.all([
    c(P), c(query(P, where("status", "==", "published"))), c(query(P, where("status", "==", "draft"))),
    c(query(P, where("stock", "==", 0))), c(query(P, where("stock", ">", 0), where("stock", "<=", LOW_STOCK))),
    c(collection(db, "categories")),
    getDocs(query(P, orderBy("createdAt", "desc"), limit(5))),
  ]);
  return { total, published, draft, out, low, cats, recent: recent.docs.map((d) => ({ id: d.id, ...d.data() })) };
}

/* ------------------------- one-time import of bundled data ------------------------- */
// Creates only what is missing. Existing documents are never overwritten.
export async function seedFromBundled(onProgress = () => {}) {
  const summary = { categories: [0, 0], collections: [0, 0], tags: [0, 0], products: [0, 0] }; // [created, skipped]
  const existing = async (name) => new Set((await getDocs(collection(db, name))).docs.map((d) => d.id));
  const write = async (name, items, ids, conv, key) => {
    const have = await existing(name);
    let batch = writeBatch(db), n = 0;
    for (const it of items) {
      const id = ids(it);
      if (have.has(id)) { summary[key][1]++; continue; }
      batch.set(doc(db, name, id), conv(it)); summary[key][0]++; n++;
      if (n % 400 === 0) { await batch.commit(); batch = writeBatch(db); }
    }
    await batch.commit();
    onProgress(`${name}: ${summary[key][0]} created, ${summary[key][1]} already there`);
  };
  const cats = []; let order = 0;
  taxonomy.categories.forEach((c) => {
    cats.push({ slug: c.slug, name: c.name, kind: c.kind, parent: "", order: order++ });
    c.subs.forEach((s) => cats.push({ slug: s.slug, name: s.name, kind: c.kind, parent: c.slug, order: order++ }));
  });
  await write("categories", cats, (c) => c.slug, (c) => ({ name: c.name, kind: c.kind, parent: c.parent, description: "", imageUrl: "", visible: true, order: c.order }), "categories");
  await write("collections", taxonomy.collections, (c) => c.slug, (c) => clean({ name: c.name, type: c.type, rule: c.rule, productIds: c.productIds, visible: true, order: c.order }), "collections");
  const tagSet = [...new Set(staticCatalog.products.flatMap((p) => p.tags || []))];
  await write("tags", tagSet, (t) => t, (t) => ({ name: t.replace(/-/g, " ").replace(/^\w/, (x) => x.toUpperCase()) }), "tags");
  const t0 = now();
  await write("products", staticCatalog.products, (p) => p.id, (p) => clean({ ...p, nameLower: p.name.toLowerCase(), createdAt: t0, updatedAt: t0 }), "products");
  return summary;
}
