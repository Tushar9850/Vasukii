import React, { useCallback, useEffect, useMemo, useState } from "react";
import { listProducts, saveProduct, deleteProduct, listCategories, listTags, saveTag, uploadImage, slugify, LOW_STOCK } from "./adminData.js";
import { TAXONOMY_OPTIONS as OPT } from "../lib/store.js";
import { Card, Field, Chips, inputCls, btn, btnGhost, btnDanger, useNotice } from "./ui.jsx";

const BLANK = {
  name: "", commonName: "", botanicalName: "", type: "plant", categorySlug: "", subcategorySlug: "", priceNum: "",
  blurb: "", description: "", stock: "", available: true, status: "draft", tags: [], synonyms: [], hindiNames: [], searchKeywords: [],
  attrs: { environment: "", sunlight: [], maintenance: "", watering: "", growthHabit: "", size: "", placement: [] }, attrsVerified: false,
  petSafe: "", featured: false, isNew: false, seasonal: false, badge: "", images: [], image: "", tint: "#2f855a",
  level: "", light: "", water: "", size: "",
};

function ProductForm({ initial, cats, tags, onSaved, onCancel, refreshTags }) {
  const [f, setF] = useState(() => ({ ...BLANK, ...initial, attrs: { ...BLANK.attrs, ...(initial?.attrs || {}) }, petSafe: initial?.petSafe === true ? "yes" : initial?.petSafe === false ? "no" : "" }));
  const [busy, setBusy] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [notice, say] = useNotice();
  const isNew = !initial?.id;
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const setA = (k, v) => setF((x) => ({ ...x, attrs: { ...x.attrs, [k]: v } }));
  const topCats = cats.filter((c) => !c.parent);
  const subs = cats.filter((c) => c.parent === f.categorySlug);
  const csv = (v) => (Array.isArray(v) ? v.join(", ") : v);

  const onCategory = (slug) => {
    const c = cats.find((x) => x.slug === slug);
    setF((x) => ({ ...x, categorySlug: slug, subcategorySlug: "", type: c?.kind === "supply" ? "supply" : "plant" }));
  };

  const addTag = async () => {
    try {
      if (!newTag.trim()) return;
      const slug = slugify(newTag);
      if (!tags.find((t) => t.slug === slug)) await saveTag(newTag);
      await refreshTags();
      set("tags", f.tags.includes(slug) ? f.tags : [...f.tags, slug]);
      setNewTag("");
    } catch (e) { say(e, true); }
  };

  const onImages = async (files) => {
    setBusy(true);
    try {
      const id = f.id || "new-" + Date.now();
      const urls = [];
      for (const file of files) urls.push(await uploadImage(id, file));
      setF((x) => { const images = [...(x.images || []), ...urls]; return { ...x, images, image: images[0] || "" }; });
    } catch (e) { say(e, true); }
    setBusy(false);
  };
  const removeImage = (u) => setF((x) => { const images = x.images.filter((i) => i !== u); return { ...x, images, image: images[0] || (x.image === u ? "" : x.image) }; });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { ...f, petSafe: f.petSafe === "yes" ? true : f.petSafe === "no" ? false : "" };
      if (payload.images?.length) payload.image = payload.images[0];
      const saved = await saveProduct(payload, cats);
      onSaved(saved, isNew);
    } catch (err) { say(err, true); setBusy(false); }
  };

  const sel = (value, onChange, options, blank = "Not set") => (
    <select className={inputCls} value={value || ""} onChange={(e) => onChange(e.target.value)}>
      <option value="">{blank}</option>
      {options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
    </select>
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      {notice}
      <Card title={isNew ? "Add a product" : `Edit: ${initial.name}`}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Product name *"><input className={inputCls} value={f.name} onChange={(e) => set("name", e.target.value)} required maxLength={120} /></Field>
          <Field label="Price (₹) *"><input type="number" min="0" className={inputCls} value={f.priceNum} onChange={(e) => set("priceNum", e.target.value)} required /></Field>
          <Field label="Common name"><input className={inputCls} value={f.commonName} onChange={(e) => set("commonName", e.target.value)} /></Field>
          <Field label="Botanical name" hint="Leave blank if unsure. Don't guess."><input className={inputCls} value={f.botanicalName} onChange={(e) => set("botanicalName", e.target.value)} /></Field>
          <Field label="Primary category *">
            <select className={inputCls} value={f.categorySlug} onChange={(e) => onCategory(e.target.value)} required>
              <option value="">Choose…</option>
              {topCats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Subcategory (optional)">
            <select className={inputCls} value={f.subcategorySlug} onChange={(e) => set("subcategorySlug", e.target.value)} disabled={!subs.length}>
              <option value="">None</option>
              {subs.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Short description" className="md:col-span-2"><input className={inputCls} value={f.blurb} onChange={(e) => set("blurb", e.target.value)} maxLength={240} /></Field>
          <Field label="Detailed description" className="md:col-span-2"><textarea rows={4} className={inputCls} value={f.description || ""} onChange={(e) => set("description", e.target.value)} /></Field>
        </div>
      </Card>

      <Card title="Stock & publishing">
        <div className="grid gap-4 md:grid-cols-4">
          <Field label="Status">
            <select className={inputCls} value={f.status} onChange={(e) => set("status", e.target.value)}>
              <option value="draft">Draft (hidden)</option><option value="published">Published</option>
            </select>
          </Field>
          <Field label="Stock quantity" hint={`Blank = not tracked. ≤ ${LOW_STOCK} counts as low.`}><input type="number" min="0" className={inputCls} value={f.stock ?? ""} onChange={(e) => set("stock", e.target.value)} /></Field>
          <Field label="Available" hint="Used only when stock is blank"><label className="flex items-center gap-2 pt-2 text-sm"><input type="checkbox" checked={f.available !== false} onChange={(e) => set("available", e.target.checked)} /> In stock</label></Field>
          <Field label="Badge (e.g. Bestseller)"><input className={inputCls} value={f.badge || ""} onChange={(e) => set("badge", e.target.value)} /></Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!f.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!f.isNew} onChange={(e) => set("isNew", e.target.checked)} /> New arrival</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!f.seasonal} onChange={(e) => set("seasonal", e.target.checked)} /> Seasonal pick</label>
        </div>
      </Card>

      <Card title="Images">
        <div className="mb-3 flex flex-wrap gap-3">
          {(f.images?.length ? f.images : f.image ? [f.image] : []).map((u) => (
            <div key={u} className="relative">
              <img src={u} alt="" className="h-20 w-20 rounded-lg object-cover" loading="lazy" />
              <button type="button" onClick={() => removeImage(u)} className="absolute -right-2 -top-2 rounded-full bg-red-500 px-1.5 text-xs text-white" aria-label="Remove image">✕</button>
            </div>
          ))}
        </div>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={(e) => onImages([...e.target.files])} className="text-xs text-stone-300" />
        <p className="mt-2 text-[11px] text-stone-500">JPG, PNG or WebP, up to 5 MB each. The first image is the main one.</p>
      </Card>

      <Card title="Search & tags">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Synonyms / other names" hint="Same plant only, comma separated"><input className={inputCls} value={csv(f.synonyms)} onChange={(e) => set("synonyms", e.target.value)} /></Field>
          <Field label="Hindi / regional names" hint="Comma separated"><input className={inputCls} value={csv(f.hindiNames)} onChange={(e) => set("hindiNames", e.target.value)} /></Field>
          <Field label="Extra search keywords" className="md:col-span-2"><input className={inputCls} value={csv(f.searchKeywords)} onChange={(e) => set("searchKeywords", e.target.value)} /></Field>
        </div>
        <p className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-400">Tags</p>
        <Chips options={tags.map((t) => [t.slug, t.name])} value={Array.isArray(f.tags) ? f.tags : []} onChange={(v) => set("tags", v)} />
        <div className="mt-3 flex gap-2">
          <input className={inputCls + " max-w-xs"} placeholder="New tag" value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} />
          <button type="button" className={btnGhost} onClick={addTag}>Add tag</button>
        </div>
      </Card>

      {f.type === "plant" && (
        <Card title="Plant attributes">
          <p className="mb-4 text-xs text-stone-400">Fill only what you know. Blank means unknown, and the product simply won't match that filter.</p>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Environment">{sel(f.attrs.environment, (v) => setA("environment", v), OPT.environment)}</Field>
            <Field label="Maintenance">{sel(f.attrs.maintenance, (v) => setA("maintenance", v), OPT.maintenance)}</Field>
            <Field label="Watering">{sel(f.attrs.watering, (v) => setA("watering", v), OPT.watering)}</Field>
            <Field label="Growth habit">{sel(f.attrs.growthHabit, (v) => setA("growthHabit", v), OPT.growthHabit)}</Field>
            <Field label="Plant size">{sel(f.attrs.size, (v) => setA("size", v), OPT.size)}</Field>
            <Field label="Height (cm), optional" hint="Used by the 'See it in your space' preview. Leave blank if unknown.">
              <div className="flex items-center gap-2">
                <input type="number" min="0" className={inputCls} placeholder="Min" value={f.heightCm?.[0] ?? ""} onChange={(e) => set("heightCm", [e.target.value, f.heightCm?.[1] ?? ""])} />
                <span className="text-xs text-stone-400">to</span>
                <input type="number" min="0" className={inputCls} placeholder="Max" value={f.heightCm?.[1] ?? ""} onChange={(e) => set("heightCm", [f.heightCm?.[0] ?? "", e.target.value])} />
              </div>
            </Field>
            <Field label="Pet safety (only if verified)">
              <select className={inputCls} value={f.petSafe} onChange={(e) => set("petSafe", e.target.value)}>
                <option value="">Unknown / unverified</option><option value="yes">Verified pet-safe</option><option value="no">Toxic to pets</option>
              </select>
            </Field>
            <Field label="Sunlight" className="md:col-span-3"><Chips options={OPT.sunlight} value={f.attrs.sunlight || []} onChange={(v) => setA("sunlight", v)} /></Field>
            <Field label="Placement" className="md:col-span-3"><Chips options={OPT.placement} value={f.attrs.placement || []} onChange={(v) => setA("placement", v)} /></Field>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.attrsVerified} onChange={(e) => set("attrsVerified", e.target.checked)} /> I have verified these attributes</label>
        </Card>
      )}

      <Card title="Card display text (optional)">
        <div className="grid gap-4 md:grid-cols-4">
          <Field label="Level"><input className={inputCls} value={f.level || ""} onChange={(e) => set("level", e.target.value)} /></Field>
          <Field label="Light text"><input className={inputCls} value={f.light || ""} onChange={(e) => set("light", e.target.value)} /></Field>
          <Field label="Water text"><input className={inputCls} value={f.water || ""} onChange={(e) => set("water", e.target.value)} /></Field>
          <Field label="Size text"><input className={inputCls} value={f.size || ""} onChange={(e) => set("size", e.target.value)} /></Field>
        </div>
      </Card>

      <div className="flex gap-3">
        <button className={btn} disabled={busy}>{busy ? "Saving…" : "Save product"}</button>
        <button type="button" className={btnGhost} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function Products() {
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [more, setMore] = useState(false);
  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState("");
  const [catF, setCatF] = useState("");
  const [editing, setEditing] = useState(null); // product object | "new"
  const [cats, setCats] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, say] = useNotice();

  const load = useCallback(async (reset = true, after = null, prefix = "") => {
    setLoading(true);
    try {
      const r = await listProducts({ after, prefix });
      setItems((cur) => (reset ? r.items : [...cur, ...r.items]));
      setCursor(r.last); setMore(r.more && !prefix);
    } catch (e) { say(e, true); }
    setLoading(false);
  }, [say]);

  const refreshTags = useCallback(async () => setTags(await listTags()), []);
  useEffect(() => { listCategories().then(setCats).catch(say); refreshTags().catch(say); }, [say, refreshTags]);
  useEffect(() => { const t = setTimeout(() => load(true, null, q.trim()), 300); return () => clearTimeout(t); }, [q, load]);

  const shown = useMemo(() => items.filter((p) => (!statusF || (statusF === "low" ? typeof p.stock === "number" && p.stock > 0 && p.stock <= LOW_STOCK : statusF === "out" ? p.stock === 0 : p.status === statusF)) && (!catF || p.categorySlug === catF)), [items, statusF, catF]);

  const quick = async (p, patch) => {
    try { const saved = await saveProduct({ ...p, ...patch }, cats); setItems((cur) => cur.map((x) => (x.id === p.id ? saved : x))); say("Saved"); } catch (e) { say(e, true); }
  };
  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}" permanently? This cannot be undone.\n(Tip: set it to Draft to hide it instead.)`)) return;
    try { await deleteProduct(p.id); setItems((cur) => cur.filter((x) => x.id !== p.id)); say("Deleted"); } catch (e) { say(e, true); }
  };

  if (editing)
    return (
      <ProductForm
        initial={editing === "new" ? null : editing}
        cats={cats}
        tags={tags}
        refreshTags={refreshTags}
        onCancel={() => setEditing(null)}
        onSaved={(saved, isNew) => { setItems((cur) => (isNew ? [saved, ...cur] : cur.map((x) => (x.id === saved.id ? saved : x)))); setEditing(null); say(isNew ? "Product added" : "Product saved"); }}
      />
    );

  return (
    <div className="space-y-4">
      {notice}
      <div className="flex flex-wrap items-center gap-3">
        <input className={inputCls + " max-w-xs"} placeholder="Search by name (starts with…)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <select className={inputCls + " max-w-[10rem]"} value={statusF} onChange={(e) => setStatusF(e.target.value)} aria-label="Status filter">
          <option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="out">Out of stock</option><option value="low">Low stock</option>
        </select>
        <select className={inputCls + " max-w-[14rem]"} value={catF} onChange={(e) => setCatF(e.target.value)} aria-label="Category filter">
          <option value="">All categories</option>
          {cats.filter((c) => !c.parent).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <button className={btn + " ml-auto"} onClick={() => setEditing("new")}>+ Add product</button>
      </div>
      <p className="text-xs text-stone-400">{loading ? "Loading…" : `${shown.length} shown (${items.length} loaded)`} · status/category filters apply to loaded rows</p>
      <div className="overflow-x-auto rounded-2xl border border-stone-900/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-emerald-900/40 text-[11px] uppercase tracking-wider text-stone-400">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-stone-900/10">
            {shown.map((p) => (
              <tr key={p.id}>
                <td className="p-3"><div className="font-medium">{p.name}</div><div className="text-[11px] text-stone-500">{p.id}{p.botanicalName ? ` · ${p.botanicalName}` : ""}</div></td>
                <td className="p-3 text-stone-300">{p.category}</td>
                <td className="p-3">{p.price}</td>
                <td className="p-3">{typeof p.stock === "number" ? p.stock : <span className="text-stone-500">not tracked</span>}</td>
                <td className="p-3"><span className={"rounded-md px-2 py-0.5 text-[11px] " + (p.status === "published" ? "bg-emerald-400/15 text-emerald-800" : "bg-amber-500/15 text-amber-300")}>{p.status}</span></td>
                <td className="space-x-2 p-3 text-right whitespace-nowrap">
                  <button className={btnGhost} onClick={() => quick(p, { status: p.status === "published" ? "draft" : "published" })}>{p.status === "published" ? "Unpublish" : "Publish"}</button>
                  <button className={btnGhost} onClick={() => setEditing(p)}>Edit</button>
                  <button className={btnDanger} onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {!loading && shown.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-stone-400">No products found. If this is a new setup, use the Import tab first.</td></tr>}
          </tbody>
        </table>
      </div>
      {more && <button className={btnGhost} disabled={loading} onClick={() => load(false, cursor, "")}>Load more</button>}
    </div>
  );
}
