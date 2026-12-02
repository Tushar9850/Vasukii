import React, { useEffect, useState } from "react";
import { dashboardStats, LOW_STOCK } from "./adminData.js";
import { Card, btn, useNotice } from "./ui.jsx";

export default function Dashboard({ goto }) {
  const [s, setS] = useState(null);
  const [notice, say] = useNotice();
  useEffect(() => { dashboardStats().then(setS).catch(say); }, [say]);
  const stat = (label, v) => (
    <div className="rounded-xl border border-stone-900/10 bg-emerald-900/30 p-4">
      <p className="text-2xl font-semibold text-stone-50">{s ? v : "…"}</p>
      <p className="mt-1 text-xs text-stone-400">{label}</p>
    </div>
  );
  return (
    <div className="space-y-6">
      {notice}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {stat("Total products", s?.total)}
        {stat("Published", s?.published)}
        {stat("Drafts", s?.draft)}
        {stat("Out of stock", s?.out)}
        {stat(`Low stock (≤ ${LOW_STOCK})`, s?.low)}
        {stat("Categories", s?.cats)}
      </div>
      {s && s.total === 0 && (
        <Card title="No products in the database yet">
          <p className="mb-3 text-sm text-stone-300">Your shop is showing the bundled catalogue. Import it once to start managing it here.</p>
          <button className={btn} onClick={() => goto("import")}>Go to Import</button>
        </Card>
      )}
      <Card title="Recently added" actions={<button className={btn} onClick={() => goto("products")}>Manage products</button>}>
        {!s ? <p className="text-sm text-stone-400">Loading…</p> : s.recent.length === 0 ? <p className="text-sm text-stone-400">Nothing yet.</p> : (
          <ul className="divide-y divide-stone-900/10 text-sm">
            {s.recent.map((p) => (
              <li key={p.id} className="flex justify-between py-2"><span>{p.name}</span><span className="text-stone-400">{p.price} · {p.status}</span></li>
            ))}
          </ul>
        )}
      </Card>
      <p className="text-xs text-stone-500">Stock is optional. Products with no stock number are treated as available. Low-stock counts only include products where you entered a stock number.</p>
    </div>
  );
}
