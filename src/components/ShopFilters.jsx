import React from "react";
import { countActive, EMPTY_FILTERS } from "../lib/catalog.js";

const FACETS = [
  ["env", "environment", "Environment"],
  ["sun", "sunlight", "Sunlight"],
  ["maint", "maintenance", "Maintenance"],
  ["water", "watering", "Watering"],
  ["size", "size", "Size"],
  ["habit", "growthHabit", "Growth habit"],
  ["place", "placement", "Placement"],
];

export function Pill({ active, onClick, children, count, tone = "emerald" }) {
  const on = tone === "solid" ? "border-emerald-600 bg-emerald-600 text-white" : "border-emerald-400 bg-emerald-400/15 text-emerald-800";
  return (
    <button
      onClick={onClick}
      aria-pressed={!!active}
      className={"rounded-[4px] border px-4 py-2 text-xs font-medium transition-colors " + (active ? on : "border-stone-900/15 text-stone-300 hover:border-stone-900/30 hover:text-stone-100")}
    >
      {children}
      {count !== undefined && <span className="ml-1.5 text-[10px] opacity-60">{count}</span>}
    </button>
  );
}

// Only offer values that at least one product actually has, so empty filters never appear.
function presentValues(products, facetKey) {
  const set = new Set();
  products.forEach((p) => {
    const v = p.attrs?.[facetKey];
    (Array.isArray(v) ? v : v ? [v] : []).forEach((x) => set.add(x));
  });
  return set;
}

export function FilterPanel({ products, options, f, setF }) {
  const toggle = (k, v) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });
  const input = "w-24 rounded-[4px] border border-stone-900/15 bg-emerald-950 px-3 py-1.5 text-xs text-stone-50 focus:border-emerald-400 focus:outline-none";
  return (
    <div className="mx-auto mt-3 max-w-5xl rounded-2xl border border-stone-900/10 bg-emerald-900/30 p-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {FACETS.map(([key, attr, label]) => {
          const present = presentValues(products, attr);
          const opts = (options[attr] || []).filter(([v]) => present.has(v) || (attr === "environment" && (present.has("both") || present.has(v))));
          if (!opts.length) return null;
          return (
            <div key={key}>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">{label}</p>
              <div className="flex flex-wrap gap-2">
                {opts.map(([v, n]) => (
                  <Pill key={v} active={f[key].includes(v)} onClick={() => toggle(key, v)}>{n}</Pill>
                ))}
              </div>
            </div>
          );
        })}
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">Price (₹)</p>
          <div className="flex items-center gap-2">
            <input type="number" min="0" inputMode="numeric" placeholder="Min" value={f.minPrice} onChange={(e) => setF({ ...f, minPrice: e.target.value })} className={input} aria-label="Minimum price" />
            <span className="text-xs text-stone-400">to</span>
            <input type="number" min="0" inputMode="numeric" placeholder="Max" value={f.maxPrice} onChange={(e) => setF({ ...f, maxPrice: e.target.value })} className={input} aria-label="Maximum price" />
          </div>
        </div>
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">Availability</p>
          <div className="flex flex-wrap gap-2">
            <Pill active={f.avail === "in"} onClick={() => setF({ ...f, avail: f.avail === "in" ? "" : "in" })}>In stock</Pill>
            <Pill active={f.avail === "out"} onClick={() => setF({ ...f, avail: f.avail === "out" ? "" : "out" })}>Out of stock</Pill>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ActiveFilters({ f, setF, options, extra = [] }) {
  const label = (attr, v) => (options[attr] || []).find(([x]) => x === v)?.[1] || v;
  const chips = [];
  FACETS.forEach(([key, attr]) => f[key].forEach((v) => chips.push([`${key}:${v}`, label(attr, v), () => setF({ ...f, [key]: f[key].filter((x) => x !== v) })])));
  if (f.minPrice !== "") chips.push(["min", `Min ₹${f.minPrice}`, () => setF({ ...f, minPrice: "" })]);
  if (f.maxPrice !== "") chips.push(["max", `Max ₹${f.maxPrice}`, () => setF({ ...f, maxPrice: "" })]);
  if (f.avail) chips.push(["avail", f.avail === "in" ? "In stock" : "Out of stock", () => setF({ ...f, avail: "" })]);
  const all = [...extra.map((e, i) => [`x${i}`, e.label, e.remove]), ...chips];
  if (!all.length) return null;
  return (
    <div className="mx-auto mt-3 flex max-w-5xl flex-wrap items-center justify-center gap-2" aria-label="Active filters">
      {all.map(([k, text, remove]) => (
        <button key={k} onClick={remove} className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-400/25">
          {text} ✕
        </button>
      ))}
    </div>
  );
}

export { EMPTY_FILTERS, countActive };
