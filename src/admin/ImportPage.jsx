import React, { useMemo, useState } from "react";
import { collection, getDocs, writeBatch, doc } from "firebase/firestore";
import { db } from "../lib/firebase.js";
import { seedFromBundled, listCategories, buildProductDoc, formatPrice, slugify } from "./adminData.js";
import { resetCatalogCache, TAXONOMY_OPTIONS as OPT } from "../lib/store.js";
import { Card, btn, btnGhost, useNotice } from "./ui.jsx";

/* Minimal RFC-4180 CSV parser (quotes, commas and newlines inside quotes). */
export function parseCSV(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some((x) => x.trim() !== "")) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

const COLS = ["name", "commonName", "botanicalName", "price", "category", "subcategory", "description", "stock", "tags", "synonyms", "environment", "sunlight", "maintenance", "watering", "growthHabit", "size", "placement"];
const TEMPLATE = COLS.join(",") + '\nMoney Plant (Golden),Money Plant,Epipremnum aureum,149,Indoor Plants,Foliage Plants,"Easy trailing plant",25,beginner|low-maintenance,pothos|devil\'s ivy,both,low-light|indirect,easy,moderate,climbing,small,bedroom|office\n';
const list = (v) => String(v || "").split("|").map((x) => x.trim()).filter(Boolean);
const valid = (opts) => new Set(opts.map(([v]) => v));

export default function ImportPage() {
  const [notice, say] = useNotice();
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState([]);
  const [rows, setRows] = useState(null); // preview rows
  const [summary, setSummary] = useState(null);

  const runSeed = async () => {
    if (!window.confirm("Import the bundled catalogue into the database? Existing records are never overwritten.")) return;
    setBusy(true); setLog([]);
    try { const s = await seedFromBundled((m) => setLog((l) => [...l, m])); resetCatalogCache(); say(`Done. Products created: ${s.products[0]}, already present: ${s.products[1]}.`); }
    catch (e) { say(e, true); }
    setBusy(false);
  };

  const onFile = async (file) => {
    setSummary(null);
    try {
      const rowsRaw = parseCSV(await file.text());
      const [head, ...body] = rowsRaw; const idx = Object.fromEntries(head.map((h, i) => [h.trim(), i]));
      if (!("name" in idx) || !("price" in idx) || !("category" in idx)) throw new Error("CSV must have at least these columns: name, price, category. Download the template to see all columns.");
      const cats = await listCategories();
      const existing = new Set((await getDocs(collection(db, "products"))).docs.map((d) => String(d.data().nameLower || "")));
      const seen = new Set();
      const out = body.map((r, n) => {
        const g = (k) => (idx[k] === undefined ? "" : (r[idx[k]] || "").trim());
        const errors = [];
        const name = g("name");
        const priceNum = Number(g("price").replace(/[₹,\s]/g, ""));
        const cat = cats.find((c) => !c.parent && (c.slug === slugify(g("category")) || c.name.toLowerCase() === g("category").toLowerCase()));
        const sub = g("subcategory") ? cats.find((c) => c.parent === cat?.slug && (c.slug === slugify(g("subcategory")) || c.name.toLowerCase() === g("subcategory").toLowerCase())) : null;
        if (!name) errors.push("name is empty");
        if (!(priceNum >= 0) || g("price") === "") errors.push("price is not a number");
        if (!cat) errors.push(`category "${g("category")}" not found`);
        if (g("subcategory") && !sub) errors.push(`subcategory "${g("subcategory")}" not found under ${cat?.name || "?"}`);
        if (g("stock") !== "" && !(Number(g("stock")) >= 0)) errors.push("stock is not a number");
        const attrs = { environment: g("environment"), sunlight: list(g("sunlight")), maintenance: g("maintenance"), watering: g("watering"), growthHabit: g("growthHabit"), size: g("size"), placement: list(g("placement")) };
        [["environment", OPT.environment], ["maintenance", OPT.maintenance], ["watering", OPT.watering], ["growthHabit", OPT.growthHabit], ["size", OPT.size]].forEach(([k, o]) => { if (attrs[k] && !valid(o).has(attrs[k])) errors.push(`${k} "${attrs[k]}" is not one of: ${o.map(([v]) => v).join(", ")}`); });
        attrs.sunlight.forEach((x) => !valid(OPT.sunlight).has(x) && errors.push(`sunlight "${x}" invalid`));
        attrs.placement.forEach((x) => !valid(OPT.placement).has(x) && errors.push(`placement "${x}" invalid`));
        const key = name.toLowerCase();
        let status = errors.length ? "error" : "new";
        if (!errors.length && (existing.has(key) || seen.has(key))) status = "duplicate";
        seen.add(key);
        const form = { name, commonName: g("commonName"), botanicalName: g("botanicalName"), type: cat?.kind === "supply" ? "supply" : "plant", categorySlug: cat?.slug || "", subcategorySlug: sub?.slug || "", priceNum, blurb: g("description").slice(0, 240), description: g("description"), stock: g("stock"), tags: list(g("tags")).map(slugify), synonyms: list(g("synonyms")), hindiNames: [], searchKeywords: [], attrs, attrsVerified: false, status: "draft", available: true, tint: "#2f855a", images: [] };
        return { n: n + 2, name, errors, status, form };
      });
      setRows({ items: out, cats });
    } catch (e) { say(e, true); }
  };

  const counts = useMemo(() => (rows ? rows.items.reduce((a, r) => ({ ...a, [r.status]: (a[r.status] || 0) + 1 }), {}) : {}), [rows]);

  const confirmImport = async () => {
    setBusy(true);
    try {
      const todo = rows.items.filter((r) => r.status === "new");
      const snap = await getDocs(collection(db, "products"));
      let max = snap.docs.reduce((m, d) => (String(d.id).startsWith("VK-") ? Math.max(m, parseInt(d.id.slice(3), 10) || 0) : m), 0);
      for (let i = 0; i < todo.length; i += 400) {
        const b = writeBatch(db);
        todo.slice(i, i + 400).forEach((r) => { max++; const id = "VK-" + String(max).padStart(4, "0"); b.set(doc(db, "products", id), buildProductDoc({ ...r.form, id }, rows.cats)); });
        await b.commit();
      }
      setSummary({ created: todo.length, duplicates: counts.duplicate || 0, errors: counts.error || 0 });
      setRows(null); resetCatalogCache();
    } catch (e) { say(e, true); }
    setBusy(false);
  };

  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([TEMPLATE], { type: "text/csv" })); a.download = "vasukii-import-template.csv"; a.click(); };

  return (
    <div className="space-y-6">
      {notice}
      <Card title="1. Import your existing products (one time)">
        <p className="mb-3 text-sm text-stone-300">Copies the bundled catalogue (all current products, prices, descriptions, images), the category structure, tags and collections into the database. Anything already in the database is left untouched, so it is safe to run again.</p>
        <button className={btn} disabled={busy} onClick={runSeed}>{busy ? "Working…" : "Import existing products"}</button>
        {log.length > 0 && <ul className="mt-3 text-xs text-stone-300">{log.map((l, i) => <li key={i}>✓ {l}</li>)}</ul>}
      </Card>

      <Card title="2. Bulk import from CSV" actions={<button className={btnGhost} onClick={download}>Download template</button>}>
        <p className="mb-3 text-sm text-stone-300">Imported products are saved as <b>drafts</b> so you can review them before publishing. Use | to separate several values (tags, sunlight, placement). Category names must match the ones in the Categories tab.</p>
        <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files[0] && onFile(e.target.files[0])} className="text-xs text-stone-300" />
        {rows && (
          <div className="mt-4">
            <p className="mb-2 text-sm">{rows.items.length} rows: <b className="text-emerald-800">{counts.new || 0} new</b>, {counts.duplicate || 0} duplicates (skipped), <b className="text-red-300">{counts.error || 0} with errors</b> (skipped)</p>
            <div className="max-h-80 overflow-auto rounded-lg border border-stone-900/10">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-emerald-900/70 text-stone-400"><tr><th className="p-2">Row</th><th className="p-2">Name</th><th className="p-2">Price</th><th className="p-2">Result</th></tr></thead>
                <tbody className="divide-y divide-stone-900/10">
                  {rows.items.map((r) => (
                    <tr key={r.n}><td className="p-2">{r.n}</td><td className="p-2">{r.name}</td><td className="p-2">{formatPrice(r.form.priceNum)}</td>
                      <td className={"p-2 " + (r.status === "error" ? "text-red-300" : r.status === "duplicate" ? "text-amber-300" : "text-emerald-800")}>{r.status === "error" ? r.errors.join("; ") : r.status === "duplicate" ? "Already exists, skipped" : "Will be created"}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex gap-2"><button className={btn} disabled={busy || !counts.new} onClick={confirmImport}>{busy ? "Importing…" : `Confirm import of ${counts.new || 0} products`}</button><button className={btnGhost} onClick={() => setRows(null)}>Cancel</button></div>
          </div>
        )}
        {summary && <p className="mt-4 rounded-lg bg-emerald-400/15 px-4 py-3 text-sm text-emerald-800">Import finished: {summary.created} created as drafts, {summary.duplicates} duplicates skipped, {summary.errors} rows skipped because of errors.</p>}
      </Card>
    </div>
  );
}
