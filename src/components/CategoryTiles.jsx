import React from "react";
import { Link } from "react-router-dom";

// Soft, on-brand gradients for categories that don't have a photo yet.
const TONES = [
  ["#cfe3d2", "#8fb79a"], ["#e9e2cf", "#c4b383"], ["#d8e6d0", "#9dbf86"], ["#e6d9cf", "#c29b83"],
  ["#d3e2e0", "#8fb4ae"], ["#ecdcc9", "#d1a874"], ["#dbe5d3", "#a6c08f"], ["#e3d6d9", "#bd949f"],
  ["#d6e4dc", "#86b09b"], ["#e8e4d2", "#bdb27d"],
];

function Leaf({ className = "" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M32 58V30" />
      <path d="M32 34C32 22 22 14 10 14c0 12 8 20 22 20Z" />
      <path d="M32 28c0-12 10-20 22-20 0 12-8 20-22 20Z" />
    </svg>
  );
}

// Image priority: image set in the admin panel > a photo of a product in that category > designed placeholder.
export function categoryImage(cat, products) {
  if (cat.imageUrl) return cat.imageUrl;
  const p = products.find((x) => x.categorySlug === cat.slug && x.image);
  return p ? p.image : "";
}

function Tile({ cat, index, image, count, active, hrefFor, onPick, compact }) {
  const [a, b] = TONES[index % TONES.length];
  const body = (
    <>
      {image ? (
        <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center" style={{ background: `linear-gradient(155deg, ${a}, ${b})` }}>
          <Leaf className="h-1/3 w-1/3 text-white/70" />
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3.5 pt-14 text-white sm:p-4 sm:pt-16">
        <h3 className={(compact ? "text-sm" : "text-[15px] sm:text-base") + " font-semibold leading-snug"}>{cat.name}</h3>
        <p className="mt-0.5 flex items-center justify-between text-xs text-white/85">
          <span>{count} {count === 1 ? "product" : "products"}</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
        </p>
      </div>
    </>
  );
  const cls =
    "group relative block w-full overflow-hidden rounded-2xl text-left shadow-sm outline-none ring-offset-2 transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-emerald-500 " +
    (compact ? "aspect-[5/4] " : "aspect-[4/5] ") + (active ? "ring-2 ring-emerald-500" : "");
  return hrefFor ? (
    <Link to={hrefFor(cat.slug)} className={cls} aria-label={`${cat.name}, ${count} ${count === 1 ? "product" : "products"}`}>{body}</Link>
  ) : (
    <button type="button" onClick={() => onPick(cat.slug)} className={cls} aria-label={`${cat.name}, ${count} ${count === 1 ? "product" : "products"}`}>{body}</button>
  );
}

export default function CategoryTiles({ categories, counts, products, active, hrefFor, onPick, compact = false, cols = "md:grid-cols-4" }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-4 ${cols}`}>
      {categories.map((c, i) => (
        <Tile key={c.slug} cat={c} index={i} image={categoryImage(c, products)} count={counts[c.slug] || 0} active={active === c.slug} hrefFor={hrefFor} onPick={onPick} compact={compact} />
      ))}
    </div>
  );
}
