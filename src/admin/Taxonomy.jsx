import React, { useCallback, useEffect, useState } from "react";
import { uploadImage, listCategories, saveCategory, deleteCategory, listTags, saveTag, deleteTag, tagUsage, listCollections, saveCollection, deleteCollection, listProducts } from "./adminData.js";
import { TAXONOMY_OPTIONS as OPT } from "../lib/store.js";
import { Card, Field, Chips, inputCls, btn, btnGhost, btnDanger, useNotice } from "./ui.jsx";

/* ------------------------------- Categories ------------------------------- */
function Categories({ say }) {
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState(null);
  const load = useCallback(() => listCategories().then(setCats).catch(say), [say]);
  useEffect(() => { load(); }, [load]);
  const parents = cats.filter((c) => !c.parent);
  const save = async (e) => {
    e.preventDefault();
    try { await saveCategory(form, !form.slug); setForm(null); say("Category saved"); load(); } catch (err) { say(err, true); }
  };
  const del = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try { await deleteCategory(c.slug); say("Deleted"); load(); } catch (err) { say(err, true); }
  };
  const row = (c, indent) => (
    <li key={c.slug} className="flex flex-wrap items-center justify-between gap-2 py-2">
      <span className={indent ? "pl-6 text-stone-300" : "font-medium"}>{indent ? "↳ " : ""}{c.name} {c.visible === false && <em className="text-xs text-amber-300">(hidden)</em>} <span className="text-[11px] text-stone-500">{c.kind}</span></span>
      <span className="space-x-2">
        <button className={btnGhost} onClick={() => setForm({ ...c })}>Edit</button>
        <button className={btnDanger} onClick={() => del(c)}>Delete</button>
      </span>
    </li>
  );
  return (
    <Card title="Categories & subcategories" actions={<button className={btn} onClick={() => setForm({ name: "", kind: "plant", parent: "", description: "", imageUrl: "", visible: true, order: cats.length })}>+ Add</button>}>
      {form && (
        <form onSubmit={save} className="mb-5 grid gap-3 rounded-xl border border-stone-900/10 p-4 md:grid-cols-3">
          <Field label="Name *"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
          <Field label="Parent (blank = main category)">
            <select className={inputCls} value={form.parent || ""} onChange={(e) => setForm({ ...form, parent: e.target.value })}>
              <option value="">None (main)</option>
              {parents.filter((p) => p.slug !== form.slug).map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Kind"><select className={inputCls} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}><option value="plant">Plant</option><option value="supply">Supply (pots, soil…)</option></select></Field>
          <Field label="Description" className="md:col-span-2"><input className={inputCls} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <Field label="Category photo (shown on the tile)" hint="JPG/PNG/WebP, up to 5 MB. Portrait photos look best. Without one, a product photo or a plain tile is used.">
            <input type="file" accept="image/jpeg,image/png,image/webp" className="text-xs text-stone-300" onChange={async (e) => { const f = e.target.files[0]; if (!f) return; try { const url = await uploadImage(form.slug || "new-" + Date.now(), f, "categories"); setForm((x) => ({ ...x, imageUrl: url })); say("Photo uploaded. Press Save to keep it."); } catch (err) { say(err, true); } }} />
            {form.imageUrl && <span className="mt-2 flex items-center gap-2"><img src={form.imageUrl} alt="" className="h-14 w-11 rounded object-cover" /><button type="button" className="text-xs underline" onClick={() => setForm({ ...form, imageUrl: "" })}>remove</button></span>}
          </Field>
          <Field label="Display order"><input type="number" className={inputCls} value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} /></Field>
          <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={form.visible !== false} onChange={(e) => setForm({ ...form, visible: e.target.checked })} /> Visible in shop</label>
          <div className="flex items-end gap-2"><button className={btn}>Save</button><button type="button" className={btnGhost} onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      )}
      {cats.length === 0 && <p className="text-sm text-stone-400">No categories yet. Use the Import tab to create the standard set.</p>}
      <ul className="divide-y divide-stone-900/10 text-sm">
        {parents.map((p) => (
          <React.Fragment key={p.slug}>{row(p, false)}{cats.filter((c) => c.parent === p.slug).map((c) => row(c, true))}</React.Fragment>
        ))}
      </ul>
      <p className="mt-3 text-[11px] text-stone-500">Renaming is safe: products link to the category, not its name. Categories with products can't be deleted. Empty categories are hidden in the shop automatically.</p>
    </Card>
  );
}

/* ---------------------------------- Tags ---------------------------------- */
function Tags({ say }) {
  const [tags, setTags] = useState([]);
  const [usage, setUsage] = useState({});
  const [name, setName] = useState("");
  const load = useCallback(async () => {
    const t = await listTags();
    setTags(t);
    const u = {};
    await Promise.all(t.map(async (x) => { u[x.slug] = await tagUsage(x.slug); }));
    setUsage(u);
  }, []);
  useEffect(() => { load().catch(say); }, [load, say]);
  const add = async (e) => { e.preventDefault(); try { await saveTag(name); setName(""); say("Tag added"); load(); } catch (err) { say(err, true); } };
  const rename = async (t) => { const n = window.prompt("Rename tag", t.name); if (n && n.trim()) { try { await saveTag(n, t.slug); load(); } catch (err) { say(err, true); } } };
  const del = async (t) => { try { await deleteTag(t.slug); say("Deleted"); load(); } catch (err) { say(err, true); } };
  return (
    <Card title="Tags">
      <form onSubmit={add} className="mb-4 flex gap-2"><input className={inputCls + " max-w-xs"} placeholder="New tag, e.g. Low maintenance" value={name} onChange={(e) => setName(e.target.value)} required /><button className={btn}>Add</button></form>
      <ul className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {tags.map((t) => (
          <li key={t.slug} className="flex items-center justify-between rounded-lg border border-stone-900/10 px-3 py-2">
            <span>{t.name} <span className="text-[11px] text-stone-500">({usage[t.slug] ?? "…"})</span></span>
            <span className="space-x-1"><button className="text-xs underline" onClick={() => rename(t)}>rename</button>
              <button className="text-xs text-red-300 underline disabled:opacity-40" disabled={usage[t.slug] > 0} onClick={() => del(t)} title={usage[t.slug] > 0 ? "In use" : "Delete"}>delete</button></span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] text-stone-500">Duplicate spellings like "Low Maintenance" / "Low-maintenance" are blocked: they are the same tag. Only unused tags can be deleted.</p>
    </Card>
  );
}

/* ------------------------------- Collections ------------------------------ */
function Collections({ say }) {
  const [cols, setCols] = useState([]);
  const [tags, setTags] = useState([]);
  const [form, setForm] = useState(null);
  const [pick, setPick] = useState({ q: "", res: [] });
  const load = useCallback(() => listCollections().then(setCols).catch(say), [say]);
  useEffect(() => { load(); listTags().then(setTags).catch(() => {}); }, [load]);
  const rule = form?.rule || {};
  const setRule = (patch) => setForm({ ...form, rule: { ...rule, ...patch } });
  const clearEmpty = (r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== "" && v !== undefined && !(Array.isArray(v) && !v.length) && !(typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length)));
  const attr = rule.attr || {};
  const setAttr = (k, v) => { const a = { ...attr, [k]: v }; if (!v.length) delete a[k]; setRule({ attr: a }); };

  const save = async (e) => {
    e.preventDefault();
    try {
      const out = { ...form, rule: form.type === "rule" ? clearEmpty(form.rule || {}) : undefined };
      if (out.type === "rule" && !Object.keys(out.rule).length) throw new Error("Add at least one rule, or switch to a manual collection.");
      await saveCollection(out, !form.slug); setForm(null); say("Collection saved"); load();
    } catch (err) { say(err, true); }
  };
  const search = async (q) => {
    setPick({ q, res: [] });
    if (q.trim().length < 2) return;
    try { const r = await listProducts({ prefix: q.trim() }); setPick({ q, res: r.items.slice(0, 8) }); } catch (e) { say(e, true); }
  };
  return (
    <Card title="Collections" actions={<button className={btn} onClick={() => setForm({ name: "", type: "rule", rule: {}, productIds: [], visible: true, order: cols.length })}>+ Add</button>}>
      {form && (
        <form onSubmit={save} className="mb-5 space-y-4 rounded-xl border border-stone-900/10 p-4">
          <div className="grid gap-3 md:grid-cols-4">
            <Field label="Name *" className="md:col-span-2"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
            <Field label="Type"><select className={inputCls} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} disabled={!!form.slug}><option value="rule">Rule-based (automatic)</option><option value="manual">Manually curated</option></select></Field>
            <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={form.visible !== false} onChange={(e) => setForm({ ...form, visible: e.target.checked })} /> Visible</label>
          </div>
          {form.type === "rule" ? (
            <div className="space-y-3">
              <Field label="Has any of these tags"><Chips options={tags.map((t) => [t.slug, t.name])} value={rule.tagsAny || []} onChange={(v) => setRule({ tagsAny: v })} /></Field>
              <Field label="Sunlight includes"><Chips options={OPT.sunlight} value={attr.sunlight || []} onChange={(v) => setAttr("sunlight", v)} /></Field>
              <Field label="Placement includes"><Chips options={OPT.placement} value={attr.placement || []} onChange={(v) => setAttr("placement", v)} /></Field>
              <Field label="Maintenance is"><Chips options={OPT.maintenance} value={attr.maintenance || []} onChange={(v) => setAttr("maintenance", v)} /></Field>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={rule.petSafe === true} onChange={(e) => setRule({ petSafe: e.target.checked ? true : undefined })} /> Verified pet-safe only</label>
                <select className={inputCls + " max-w-[12rem]"} value={rule.flag || ""} onChange={(e) => setRule({ flag: e.target.value })}><option value="">No flag</option><option value="featured">Featured</option><option value="isNew">New arrival</option><option value="seasonal">Seasonal</option></select>
                <input className={inputCls + " max-w-[12rem]"} placeholder="Badge text, e.g. Bestseller" value={rule.badge || ""} onChange={(e) => setRule({ badge: e.target.value })} />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <Field label="Find a product to add"><input className={inputCls + " max-w-xs"} value={pick.q} onChange={(e) => search(e.target.value)} placeholder="Type the start of a name" /></Field>
              <div className="flex flex-wrap gap-2">{pick.res.map((p) => <button type="button" key={p.id} className={btnGhost} onClick={() => !form.productIds.includes(p.id) && setForm({ ...form, productIds: [...form.productIds, p.id] })}>+ {p.name}</button>)}</div>
              <div className="flex flex-wrap gap-2 text-xs">{form.productIds.map((id) => <button type="button" key={id} className="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-800" onClick={() => setForm({ ...form, productIds: form.productIds.filter((x) => x !== id) })}>{id} ✕</button>)}{!form.productIds.length && <span className="text-stone-500">No products yet</span>}</div>
            </div>
          )}
          <div className="flex gap-2"><button className={btn}>Save collection</button><button type="button" className={btnGhost} onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      )}
      <ul className="divide-y divide-stone-900/10 text-sm">
        {cols.map((c) => (
          <li key={c.slug} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>{c.name} <span className={"ml-2 rounded-md px-2 py-0.5 text-[11px] " + (c.type === "manual" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-400/15 text-emerald-800")}>{c.type === "manual" ? "Manual" : "Rule-based"}</span>{c.visible === false && <em className="ml-2 text-xs text-amber-300">hidden</em>}</span>
            <span className="space-x-2"><button className={btnGhost} onClick={() => setForm({ ...c })}>Edit</button><button className={btnDanger} onClick={() => window.confirm(`Delete "${c.name}"?`) && deleteCollection(c.slug).then(load).catch((e) => say(e, true))}>Delete</button></span>
          </li>
        ))}
        {!cols.length && <li className="py-3 text-stone-400">No collections yet. Use the Import tab to create the standard set.</li>}
      </ul>
      <p className="mt-3 text-[11px] text-stone-500">Rule-based collections fill themselves from product tags and attributes. Manual collections hold only the products you pick. Collections with no products are hidden in the shop.</p>
    </Card>
  );
}

export default function Taxonomy() {
  const [notice, say] = useNotice();
  return <div className="space-y-6">{notice}<Categories say={say} /><Tags say={say} /><Collections say={say} /></div>;
}
