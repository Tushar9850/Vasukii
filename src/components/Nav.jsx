import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useT, LangToggle } from "../i18n.jsx";
import { useCart } from "../lib/cart.js";
import { useSaved } from "../lib/saved.js";

const WHATSAPP = "https://wa.me/917905611170";
const INSTAGRAM = "https://instagram.com/vasukii_officials";

const ITEMS = [
  { to: "/shop", key: "shop" },
  { to: "/plant-walls", key: "walls" },
  { to: "/blog", key: "care" },
  { to: "/story", key: "about" },
];

const Icon = ({ children }) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const iconBtn = "relative p-2 text-stone-50 transition-colors hover:text-emerald-500";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { t } = useT();
  const { count } = useCart();
  const saved = useSaved();

  return (
    <nav className="sticky top-0 z-40 border-b border-stone-800 bg-emerald-950/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-4 px-5 md:px-12">
        {/* left: menu + wordmark */}
        <div className="flex items-center gap-3">
          <button onClick={() => setOpen(!open)} className="-ml-2 p-2 text-stone-50 hover:text-emerald-500 lg:hidden" aria-label="Open navigation menu" aria-expanded={open}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6l-12 12" /> : <path d="M4 8h16M4 12h16M4 16h16" />}
            </svg>
          </button>
          <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2 sm:gap-2.5" aria-label="Vasukii, home">
            <img src="/vasukii-mark.png" alt="" width="33" height="32" className="h-7 w-auto sm:h-8" />
            <span className="font-serif text-[21px] font-medium uppercase tracking-[0.14em] text-stone-50 sm:text-[26px] sm:tracking-[0.18em] md:text-[28px]">Vasukii</span>
          </Link>
        </div>

        {/* centre: links (wide screens) */}
        <div className="hidden items-center gap-9 text-[14px] tracking-[0.02em] lg:flex">
          {ITEMS.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.to === "/"} className={({ isActive }) => "py-1 transition-colors hover:text-amber-500 " + (isActive ? "text-amber-500" : "text-stone-50")}>
              {t(it.key)}
            </NavLink>
          ))}
        </div>

        {/* right: search, saved, bag */}
        <div className="flex items-center gap-1 sm:gap-3">
          <div className="hidden lg:block"><LangToggle /></div>
          <Link to="/shop#search" aria-label="Search plants and pots" className={iconBtn}>
            <Icon><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Icon>
          </Link>
          <Link to="/shop?saved=1#products" aria-label={`Saved items, ${saved.count} saved`} className={iconBtn}>
            <Icon><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1Z" /></Icon>
            {saved.count > 0 && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" />}
          </Link>
          <Link to="/shop?bag=1" aria-label={`Open basket, ${count} items`} className="flex items-center gap-2 py-2 pl-2 pr-1 text-[13px] font-medium text-stone-50 transition-colors hover:text-emerald-500">
            <Icon><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></Icon>
            <span className="tabular-nums"><span className="hidden sm:inline">Bag </span>({count})</span>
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
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone-800 pt-4">
            <LangToggle />
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="rounded-[4px] bg-emerald-500 px-4 py-2.5 text-center text-[13px] font-medium text-emerald-950">
              {t("message")}
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}

export { WHATSAPP, INSTAGRAM };
