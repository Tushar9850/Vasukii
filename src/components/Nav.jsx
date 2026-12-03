import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useT, LangToggle } from "../i18n.jsx";
import { useCart } from "../lib/cart.js";

const WHATSAPP = "https://wa.me/917905611170";
const INSTAGRAM = "https://instagram.com/vasukii_officials";

const ITEMS = [
  { to: "/shop", key: "shop" },
  { to: "/plant-walls", key: "walls" },
  { to: "/blog", key: "care" },
  { to: "/story", key: "about" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { t } = useT();
  const { count } = useCart();

  return (
    <nav className="sticky top-0 z-40 border-b border-stone-800 bg-emerald-950/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-4 px-5 md:px-12">
        <div className="flex items-center gap-3">
          <button onClick={() => setOpen(!open)} className="-ml-2 p-2 text-stone-50 lg:hidden" aria-label="Toggle menu" aria-expanded={open}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              {open ? <path d="M6 6l12 12M18 6l-12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <img src="/vasukii-logo.png" alt="" className="h-7 w-auto" />
            <span className="font-serif text-[26px] font-medium uppercase tracking-[0.18em] text-stone-50">Vasukii</span>
          </Link>
        </div>

        <div className="hidden items-center gap-9 text-[14px] tracking-[0.02em] lg:flex">
          {ITEMS.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.to === "/"} className={({ isActive }) => "py-1 transition-colors hover:text-amber-500 " + (isActive ? "text-amber-500" : "text-stone-50")}>
              {t(it.key)}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="hidden rounded-[4px] border border-stone-800 px-4 py-2 text-[13px] font-medium text-stone-50 transition-colors hover:border-stone-50 lg:inline-block">
            {t("message")}
          </a>
          <LangToggle />
          <Link to="/shop?bag=1" aria-label={`Open basket, ${count} items`} className="flex items-center gap-2 py-2 text-[13px] font-medium text-stone-50 transition-colors hover:text-emerald-500">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
            <span className="tabular-nums">Bag ({count})</span>
          </Link>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-1 border-t border-stone-800 bg-emerald-950 px-6 py-4 lg:hidden">
          {ITEMS.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.to === "/"} onClick={() => setOpen(false)} className="py-2.5 text-left text-[16px] text-stone-50">
              {t(it.key)}
            </NavLink>
          ))}
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="mt-2 rounded-[4px] bg-emerald-500 px-4 py-3 text-center text-[13px] font-medium text-emerald-950">
            {t("message")}
          </a>
        </div>
      )}
    </nav>
  );
}

export { WHATSAPP, INSTAGRAM };
