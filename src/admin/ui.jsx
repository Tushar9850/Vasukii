import React, { useState, useCallback } from "react";

export const inputCls = "w-full rounded-lg border border-stone-900/15 bg-emerald-950 px-3 py-2 text-sm text-stone-50 placeholder-stone-500 focus:border-emerald-400 focus:outline-none";
export const btn = "rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50";
export const btnGhost = "rounded-full border border-stone-900/20 px-4 py-2 text-xs font-semibold text-stone-200 hover:border-stone-900/40 disabled:opacity-50";
export const btnDanger = "rounded-full border border-red-400/50 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/10 disabled:opacity-50";

export function Field({ label, hint, children, className = "" }) {
  return (
    <label className={"block " + className}>
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-400">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-stone-500">{hint}</span>}
    </label>
  );
}

export function Card({ title, children, actions }) {
  return (
    <section className="rounded-2xl border border-stone-900/10 bg-emerald-900/30 p-5">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-stone-50">{title}</h2>
          <div className="flex gap-2">{actions}</div>
        </div>
      )}
      {children}
    </section>
  );
}

export function Chips({ options, value, onChange }) {
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(([v, n]) => (
        <button type="button" key={v} onClick={() => toggle(v)} aria-pressed={value.includes(v)}
          className={"rounded-full border px-3 py-1 text-xs " + (value.includes(v) ? "border-emerald-400 bg-emerald-400/15 text-emerald-800" : "border-stone-900/15 text-stone-300")}>
          {n}
        </button>
      ))}
    </div>
  );
}

// Small notice banner hook: const [notice, say] = useNotice(); say("Saved") / say(err, true)
export function useNotice() {
  const [n, setN] = useState(null);
  const say = useCallback((msg, isError = false) => {
    setN({ msg: msg?.message || String(msg), isError });
    if (!isError) setTimeout(() => setN(null), 4000);
  }, []);
  const node = n ? (
    <div role="status" className={"mb-4 rounded-lg px-4 py-2.5 text-sm " + (n.isError ? "bg-red-500/15 text-red-300" : "bg-emerald-400/15 text-emerald-800")}>
      {n.msg} <button className="ml-2 underline" onClick={() => setN(null)}>dismiss</button>
    </div>
  ) : null;
  return [node, say];
}
