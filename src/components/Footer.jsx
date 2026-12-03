import React from "react";
import { Link } from "react-router-dom";
import { WHATSAPP, INSTAGRAM } from "./Nav.jsx";

const h = "mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-50";
const a = "block text-[13px] text-stone-300 transition-colors hover:text-stone-50";

export default function Footer() {
  return (
    <footer className="border-t border-stone-800 bg-emerald-950">
      <div className="mx-auto max-w-[1360px] px-5 py-14 md:px-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="mb-4 block font-serif text-2xl font-medium uppercase tracking-[0.18em] text-stone-50">Vasukii</span>
            <p className="mb-4 text-[13px] leading-[1.65] text-stone-300">Plants, pots and garden care from local growers and gardeners, starting in Lucknow.</p>
            <p className="text-[12px] font-medium text-stone-50">Based in Lucknow, Uttar Pradesh</p>
          </div>
          <div>
            <h4 className={h}>Shop</h4>
            <div className="space-y-2.5">
              <Link to="/shop?cat=indoor-plants#products" className={a}>Indoor plants</Link>
              <Link to="/shop?cat=outdoor-garden-plants#products" className={a}>Outdoor &amp; garden plants</Link>
              <Link to="/shop?cat=pots-planters#products" className={a}>Pots &amp; planters</Link>
              <Link to="/shop?cat=combos-gifts#products" className={a}>Combos &amp; gifts</Link>
            </div>
          </div>
          <div>
            <h4 className={h}>Services &amp; guides</h4>
            <div className="space-y-2.5">
              <Link to="/plant-walls" className={a}>Plant walls &amp; garden design</Link>
              <Link to="/what-we-do" className={a}>What we do</Link>
              <Link to="/blog" className={a}>Plant care blog</Link>
              <Link to="/story" className={a}>Our story</Link>
            </div>
          </div>
          <div>
            <h4 className={h}>Reach us</h4>
            <div className="space-y-2.5">
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={a}>WhatsApp</a>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={a}>Instagram</a>
              <p className="pt-1 text-[12px] leading-relaxed text-stone-400">Delivery within Lucknow · ₹75, free on orders of ₹399+ · UPI or cash on delivery</p>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-stone-800 pt-8 text-[12px] text-stone-400 sm:flex-row">
          <span>© 2026 Vasukii. Rooted in Lucknow.</span>
          <span>Plants · Gardening services · Garden design · India (INR ₹)</span>
        </div>
      </div>
    </footer>
  );
}
