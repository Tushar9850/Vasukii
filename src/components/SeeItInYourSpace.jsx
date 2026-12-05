import React, { useRef, useState } from "react";
import SmartImg from "./SmartImg.jsx";

/**
 * "See it in your space" visualizer. Generic: it renders whatever `items` it is given.
 * Item shape: { id, name, shortLabel, botanicalName, heightCm: [min,max]|null, vessel, lightRequirement,
 *               wateringCadence, careNote, priceInr, image, tint }
 * Props: items, initialRoomId, initialItemId, bagCount, onAddToBag(item, room), onSelectItem(item)
 * The vertical bar shows the plant's REAL height as a share of the room's reference height (ceiling, or railing on the balcony); it is hidden when no height is listed.
 * Room photos are mood references only (they are never scaled to match the plant).
 */
export const ROOM_PRESETS = [
  { id: "living-room", label: "Living Room", ceilingLabel: "Reference Ceiling: 10 ft", referenceFt: 10, referenceName: "Ceiling", backdrop: "/rooms/living-room.jpg" },
  { id: "bedroom", label: "Bedroom", ceilingLabel: "Reference Ceiling: 9.5 ft", referenceFt: 9.5, referenceName: "Ceiling", backdrop: "/rooms/bedroom.jpg" },
  { id: "hall", label: "Hall", ceilingLabel: "Reference Ceiling: 10 ft", referenceFt: 10, referenceName: "Ceiling", backdrop: "/rooms/hall.jpg" },
];

const ZOOM_MIN = 70;
const ZOOM_MAX = 130;
const formatINR = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const toFt = (cm) => Math.round((cm / 30.48) * 10) / 10;
const cmRange = (h) => (h[0] === h[1] ? `${h[0]} cm` : `${h[0]} – ${h[1]} cm`);
const ftRange = (h) => (toFt(h[0]) === toFt(h[1]) ? `${toFt(h[0])} ft` : `${toFt(h[0])} – ${toFt(h[1])} ft`);

const Icon = ({ children, className = "h-3.5 w-3.5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export default function SeeItInYourSpace({ items, initialRoomId = "living-room", initialItemId, bagCount = 0, onAddToBag, onSelectItem }) {
  const [roomId, setRoomId] = useState(initialRoomId);
  const [itemId, setItemId] = useState(initialItemId || items[0]?.id);
  const [zoom, setZoom] = useState(100);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [justAdded, setJustAdded] = useState(false);
  const detailsRef = useRef(null);

  const room = ROOM_PRESETS.find((r) => r.id === roomId) || ROOM_PRESETS[0];
  const item = items.find((i) => i.id === itemId) || items[0];
  if (!item) return null;

  const visualScale = zoom / 100;
  const h = item.heightCm;
  const referenceCm = room.referenceFt * 30.48;
  const share = h ? Math.min(100, Math.max(2, Math.round((((h[0] + h[1]) / 2) / referenceCm) * 100))) : null; // real proportion

  const select = (i) => { setItemId(i.id); setJustAdded(false); onSelectItem?.(i); };
  const add = () => { onAddToBag?.(item, room); setJustAdded(true); window.setTimeout(() => setJustAdded(false), 2000); };
  const inspect = () => { setDetailsOpen(true); detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); };

  const card = "rounded-[8px] border border-[#E3DFD6] bg-[#FAF8F4] p-3.5";
  const cardHead = "mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9E6346]";

  return (
    <section id="see-it-in-your-space" aria-labelledby="vasukii-space-heading" className="w-full scroll-mt-20 border-t border-[#E3DFD6] bg-[#FAF8F4] px-4 py-12 text-[#1C1F1A] sm:px-8 md:py-16 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* header: title + room tabs */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 id="vasukii-space-heading" className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1F1A] md:text-[13px]">See it in your space</h2>
            <p className="mt-1 text-[13px] text-[#5C6158] md:text-[14px]">Compare a plant's listed height against a typical room. The room photo is for mood, not to scale. Use zoom to enlarge or shrink the plant card.</p>
          </div>
          <div role="tablist" aria-label="Select room setting" className="inline-flex items-center gap-1 self-start rounded-[8px] border border-[#E3DFD6] bg-[#FAF8F4] p-1 sm:self-auto">
            {ROOM_PRESETS.map((r) => (
              <button key={r.id} type="button" role="tab" aria-selected={r.id === room.id} onClick={() => setRoomId(r.id)}
                className={"cursor-pointer rounded-[6px] px-3.5 py-1.5 text-[12px] font-medium transition-all duration-200 md:text-[13px] " + (r.id === room.id ? "bg-[#233829] text-white shadow-sm" : "bg-transparent text-[#5C6158] hover:text-[#1C1F1A]")}>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* stage */}
        <div className="relative aspect-[4/3] max-h-[680px] min-h-[380px] w-full overflow-hidden rounded-[12px] border border-[#E3DFD6] bg-[#F2EFE9] shadow-sm sm:aspect-[16/10] lg:aspect-[16/9.5]">
          <SmartImg src={room.backdrop} dark alt="" className="h-full w-full object-cover object-center" />
          <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(28,31,26,0.14) 0%, rgba(28,31,26,0.06) 50%, rgba(28,31,26,0.28) 100%)" }} />

          <div className="absolute left-3.5 top-3.5 z-10 inline-flex items-center rounded-[6px] bg-[#233829]/90 px-3.5 py-1.5 text-[11px] font-medium tabular-nums tracking-[0.01em] text-[#FAF8F4] shadow-sm backdrop-blur-sm sm:left-5 sm:top-5 sm:text-[12px]">
            {room.ceilingLabel} · {h ? `${ftRange(h)} tall` : "Height not listed yet"}
          </div>

          {/* real-proportion height bar (only when the product lists a height) */}
          {share !== null && (
            <div aria-hidden="true" className="pointer-events-none absolute bottom-6 left-5 top-16 z-10 hidden flex-col items-center justify-between sm:flex">
              <span className="rounded border border-[#E3DFD6] bg-[#FAF8F4]/85 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[#1C1F1A]">{room.referenceFt} ft</span>
              <div className="relative my-2 flex w-[2px] flex-1 items-end justify-center rounded-full bg-[#FAF8F4]/55">
                <div className="w-[3px] rounded-full bg-[#9E6346] transition-all duration-300" style={{ height: `${share}%` }} />
              </div>
              <span className="rounded border border-[#E3DFD6] bg-[#FAF8F4]/85 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[#1C1F1A]">Floor</span>
            </div>
          )}

          {/* inset preview card */}
          <div className="absolute bottom-3.5 right-3.5 z-20 w-[168px] origin-bottom-right rounded-[10px] border border-[#E3DFD6] bg-[#FAF8F4] p-2.5 shadow-xl transition-transform duration-300 ease-out sm:bottom-5 sm:right-5 sm:w-[228px] sm:p-3.5 md:w-[244px]" style={{ transform: `scale(${visualScale})` }}>
            <div className="relative mb-2.5 aspect-[4/4.3] w-full overflow-hidden rounded-[6px] border border-[#E3DFD6] bg-[#F2EFE9]">
              <SmartImg src={item.image} alt={item.name} tone={item.tint ? `${item.tint}33` : undefined} className="h-full w-full object-cover transition-all duration-300" />
              <span className="absolute bottom-2 right-2 rounded-[4px] border border-[#E3DFD6] bg-[#FAF8F4]/95 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#1C1F1A]">{formatINR(item.priceInr)}</span>
            </div>
            <h3 className="line-clamp-1 text-[13px] font-semibold leading-snug text-[#1C1F1A] sm:text-[14px]">{item.name}</h3>
            <p className="mt-0.5 text-[11px] tabular-nums text-[#5C6158] sm:text-[12px]">{h ? `Height: ${cmRange(h)}` : "Height not listed yet"}</p>
            {item.vessel && <p className="mt-1 hidden truncate text-[11px] text-[#8C9086] sm:block">{item.vessel}</p>}
          </div>
        </div>

        <div className="relative z-20 -mt-1.5 mb-4 flex justify-end pr-1">
          <span className="pointer-events-none inline-flex items-center gap-1.5 rounded-full border border-[#E3DFD6] bg-[#FAF8F4] px-3 py-1 text-[11px] font-medium text-[#1C1F1A] shadow-sm">
            <Icon className="h-3 w-3 text-[#9E6346]"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /></Icon>
            <span>Vasukii Luxury Minimal</span>
          </span>
        </div>

        {/* control bar */}
        <div className="flex flex-col justify-between gap-4 border-t border-[#E3DFD6] pt-3 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {items.map((i) => (
              <button key={i.id} type="button" onClick={() => select(i)} aria-pressed={i.id === item.id}
                className={"cursor-pointer whitespace-nowrap rounded-[6px] border px-3.5 py-2 text-[12px] transition-all duration-200 md:text-[13px] " + (i.id === item.id ? "border-[#1C1F1A] bg-[#FAF8F4] font-medium text-[#1C1F1A] shadow-sm" : "border-[#E3DFD6] bg-[#FAF8F4] text-[#5C6158] hover:border-[#8C9086] hover:text-[#1C1F1A]")}>
                {i.shortLabel || i.name}
              </button>
            ))}
            <button type="button" onClick={inspect} aria-label="Inspect full plant details" title="Inspect full plant details"
              className="ml-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E3DFD6] bg-[#F2EFE9] text-[#1C1F1A] transition-colors hover:bg-[#E3DFD6]">
              <Icon><path d="M12 5v14M6 13l6 6 6-6" /></Icon>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
            <div className="flex items-center gap-2.5">
              <label htmlFor="vasukii-zoom-slider" className="select-none text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C6158]">Zoom plant</label>
              <button type="button" onClick={() => setZoom((z) => Math.max(ZOOM_MIN, z - 10))} disabled={zoom <= ZOOM_MIN} aria-label="Zoom out plant" className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E3DFD6] text-[#1C1F1A] transition-colors hover:bg-[#F2EFE9] disabled:cursor-not-allowed disabled:opacity-40">
                <Icon><path d="M5 12h14" /></Icon>
              </button>
              <input id="vasukii-zoom-slider" type="range" min={ZOOM_MIN} max={ZOOM_MAX} step={5} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom the plant in or out" className="w-20 cursor-pointer accent-[#233829] sm:w-28" />
              <button type="button" onClick={() => setZoom((z) => Math.min(ZOOM_MAX, z + 10))} disabled={zoom >= ZOOM_MAX} aria-label="Zoom in plant" className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E3DFD6] text-[#1C1F1A] transition-colors hover:bg-[#F2EFE9] disabled:cursor-not-allowed disabled:opacity-40">
                <Icon><path d="M12 5v14M5 12h14" /></Icon>
              </button>
              <button type="button" onClick={() => setZoom(100)} className="w-10 cursor-pointer text-right text-[11px] tabular-nums text-[#5C6158] hover:text-[#1C1F1A]" title="Reset zoom" aria-label={`Zoom ${zoom} percent. Reset to 100 percent`}>{zoom}%</button>
            </div>
            <button type="button" onClick={add} className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] bg-[#233829] px-4 py-2 text-[12px] font-medium tabular-nums tracking-[0.01em] text-[#FAF8F4] transition-colors hover:bg-[#18281D] md:text-[13px]">
              {justAdded ? (
                <><Icon><path d="M5 12l5 5 9-10" /></Icon><span>Added to Bag</span></>
              ) : (
                <>
                  <span>Add Selected</span><span className="opacity-75">· {formatINR(item.priceInr)}</span>
                  {bagCount > 0 && (
                    <span className="ml-0.5 inline-flex items-center gap-1 rounded bg-[#FAF8F4]/15 px-1.5 py-0.5 text-[11px]">
                      <Icon className="h-3 w-3"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></Icon>{bagCount}
                    </span>
                  )}
                </>
              )}
            </button>
          </div>
        </div>

        {/* details */}
        <div ref={detailsRef} className="mt-6 overflow-hidden rounded-[10px] border border-[#E3DFD6] bg-[#F2EFE9]">
          <button type="button" onClick={() => setDetailsOpen((v) => !v)} aria-expanded={detailsOpen} className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-[#EAE5DC]/60">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#1C1F1A]">
              <Icon className="h-3.5 w-3.5 text-[#9E6346]"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Icon>
              <span>Details — {item.name}{item.botanicalName ? <em className="font-normal not-italic text-[#5C6158]"> ({item.botanicalName})</em> : null}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[12px] text-[#5C6158]">
              <span>{detailsOpen ? "Hide details" : "View details"}</span>
              <Icon className={"h-4 w-4 transition-transform duration-200 " + (detailsOpen ? "" : "rotate-180")}><path d="M6 15l6-6 6 6" /></Icon>
            </span>
          </button>
          {detailsOpen && (
            <div className="grid grid-cols-1 gap-4 border-t border-[#E3DFD6]/80 px-5 pb-5 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className={card}>
                <div className={cardHead}><Icon><path d="M4 20 20 4M7 17l2 2M10 14l2 2M13 11l2 2M16 8l2 2" /></Icon><span>Height &amp; pot</span></div>
                <p className="text-[13px] font-medium tabular-nums text-[#1C1F1A]">{h ? `${ftRange(h)} (${cmRange(h)})` : "Height not listed yet"}</p>
                <p className="mt-1 text-[12px] text-[#5C6158]">{item.vessel || "Message us for pot details and exact size."}</p>
              </div>
              <div className={card}>
                <div className={cardHead}><Icon><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2" /></Icon><span>Sunlight &amp; room</span></div>
                <p className="text-[13px] font-medium text-[#1C1F1A]">{item.lightRequirement || "Ask us about the best spot"}</p>
                <p className="mt-1 text-[12px] text-[#5C6158]">{room.label} setting</p>
              </div>
              <div className={card}>
                <div className={cardHead}><Icon><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" /></Icon><span>Watering &amp; care</span></div>
                <p className="text-[13px] font-medium text-[#1C1F1A]">{item.wateringCadence || "Ask us for a watering guide"}</p>
                {item.careNote && <p className="mt-1 text-[12px] text-[#5C6158]">{item.careNote}</p>}
              </div>
              <div className={card + " flex flex-col justify-between"}>
                <div>
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#233829]">Price</span>
                  <p className="text-[18px] font-semibold tabular-nums text-[#1C1F1A]">{formatINR(item.priceInr)}</p>
                  <p className="mt-1 text-[12px] text-[#5C6158]">Delivery in Lucknow: ₹75, free on orders of ₹399+.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
