import React, { useMemo, useState } from "react";
import SmartImg from "./SmartImg.jsx";
import { TAXONOMY_OPTIONS as OPT } from "../lib/store.js";
import { MEDIA } from "../data/media.js";

const ROOMS = [
  { id: "living", label: "Living room", note: "Living room mood reference", img: MEDIA.rooms.living },
  { id: "balcony", label: "Balcony", note: "Balcony mood reference", img: MEDIA.rooms.balcony },
  { id: "study", label: "Study nook", note: "Study nook mood reference", img: MEDIA.rooms.study },
];

const Svg = ({ children, className = "h-3.5 w-3.5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const sunLabel = (p) => {
  if (p.light) return p.light;
  const s = p.attrs?.sunlight || [];
  return s.map((v) => OPT.sunlight.find(([x]) => x === v)?.[1]).filter(Boolean).join(", ");
};
const cmText = (h) => (h[0] === h[1] ? `${h[0]} cm` : `${h[0]}–${h[1]} cm`);

// Illustrative placement studio. Heights shown are the product's own listed height (admin: "Height (cm)").
// The room photo is only a mood reference, so the plant is never drawn "to scale" against it.
export default function SpacePreview({ plants, onAddToBag }) {
  const [plantId, setPlantId] = useState(plants[0]?.name);
  const [roomId, setRoomId] = useState(ROOMS[0].id);
  const [zoom, setZoom] = useState(100);
  const [ruler, setRuler] = useState(true);
  const [added, setAdded] = useState(false);

  const plant = useMemo(() => plants.find((p) => p.name === plantId) || plants[0], [plants, plantId]);
  const room = ROOMS.find((r) => r.id === roomId) || ROOMS[0];
  if (!plant) return null;

  const h = plant.heightCm;
  const mid = h ? (h[0] + h[1]) / 2 : null;
  const base = mid ? Math.min(1.4, Math.max(0.55, mid / 100)) : 1; // taller listed plants draw larger
  const scale = base * (zoom / 100);
  const light = sunLabel(plant);

  const add = () => {
    onAddToBag(plant);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section id="see-in-space" className="scroll-mt-20 border-t border-[#E3DFD6] bg-[#FAF8F4] px-5 py-16 md:px-12 md:py-24" aria-labelledby="h-space">
      <div className="mx-auto max-w-[1360px]">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E6346]">Placement studio</p>
            <h2 id="h-space" className="font-serif text-3xl font-normal leading-[1.15] tracking-[-0.015em] text-[#1C1F1A] md:text-[38px]">See It in Your Space</h2>
          </div>
          <p className="max-w-md text-sm text-[#5C6158]">Try a plant against a room setting and check its listed height before you order. Rooms are for mood only, not to scale.</p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* stage */}
          <div className="relative flex min-h-[430px] flex-col justify-between overflow-hidden rounded-[4px] border border-[#E3DFD6] bg-[#F2EFE9] md:min-h-[520px] lg:col-span-7">
            <SmartImg src={room.img} dark alt="" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1F1A]/65 via-[#1C1F1A]/15 to-[#1C1F1A]/25" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 p-4 md:p-6">
              <div className="inline-flex flex-wrap rounded-[4px] border border-[#E3DFD6] bg-[#FAF8F4]/95 p-1 backdrop-blur-sm">
                {ROOMS.map((r) => (
                  <button key={r.id} type="button" onClick={() => setRoomId(r.id)} aria-pressed={r.id === room.id}
                    className={"rounded-[3px] px-3 py-1.5 text-xs font-medium transition-colors " + (r.id === room.id ? "bg-[#233829] text-[#FAF8F4]" : "text-[#5C6158] hover:text-[#1C1F1A]")}>
                    {r.label}
                  </button>
                ))}
              </div>
              {h && (
                <button type="button" onClick={() => setRuler((v) => !v)} className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#E3DFD6] bg-[#FAF8F4]/95 px-3 py-1.5 text-xs font-medium text-[#1C1F1A] transition-colors hover:bg-white">
                  <Svg className="h-3.5 w-3.5 text-[#9E6346]"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></Svg>
                  {ruler ? "Hide height" : "Show height"}
                </button>
              )}
            </div>

            <div className="relative z-10 flex flex-1 items-end justify-center px-6 pb-4 pt-6">
              <div className="relative flex origin-bottom items-end gap-4 transition-transform duration-300 ease-out" style={{ transform: `scale(${scale})` }}>
                <div className="relative aspect-[4/5] w-44 overflow-hidden rounded-[4px] border-2 border-[#FAF8F4]/90 bg-[#F2EFE9] shadow-2xl md:w-52">
                  <SmartImg src={plant.image} alt={plant.name} tone={plant.tint ? `${plant.tint}33` : undefined} className="h-full w-full object-cover" />
                  <span className="absolute inset-x-2 bottom-2 rounded-[2px] bg-[#1C1F1A]/80 px-2 py-1 text-center text-[11px] font-medium text-[#FAF8F4]">{plant.name.split(" (")[0]}</span>
                </div>
                {h && ruler && (
                  <div className="flex h-44 flex-col justify-center border-l border-dashed border-[#FAF8F4]/90 py-1 pl-3 text-[#FAF8F4] md:h-52">
                    <span className="rounded-[2px] bg-[#1C1F1A]/75 px-2 py-0.5 text-[11px] font-medium tabular-nums tracking-wide">Height: {cmText(h)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="relative z-10 border-t border-white/10 bg-[#1C1F1A]/80 px-4 py-3.5 text-xs text-[#FAF8F4]/90 backdrop-blur-sm md:px-6">
              {room.note}. {h ? "Plant size is drawn illustratively; the listed height is real." : "Height isn't listed for this plant yet. Message us for the exact size."}
            </div>
          </div>

          {/* controls */}
          <div className="flex flex-col justify-between rounded-[4px] border border-[#E3DFD6] bg-[#F2EFE9] p-6 md:p-8 lg:col-span-5">
            <div>
              <span className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#233829]">
                <Svg className="h-3.5 w-3.5 text-[#9E6346]"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /></Svg>
                1. Choose a plant
              </span>
              <div className="mb-7 space-y-2.5">
                {plants.map((p) => (
                  <button key={p.name} type="button" onClick={() => { setPlantId(p.name); setZoom(100); }} aria-pressed={p.name === plant.name}
                    className={"flex w-full items-center justify-between gap-3 rounded-[4px] border p-3.5 text-left transition-all " + (p.name === plant.name ? "border-[#233829] bg-[#FAF8F4]" : "border-[#E3DFD6] bg-[#FAF8F4]/60 hover:bg-[#FAF8F4]")}>
                    <div className="flex min-w-0 items-center gap-3">
                      <SmartImg src={p.image} tone={p.tint ? `${p.tint}33` : undefined} className="h-14 w-12 shrink-0 rounded-[3px] border border-[#E3DFD6] object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#1C1F1A]">{p.name.split(" (")[0]}</p>
                        <p className="mt-0.5 truncate text-xs text-[#5C6158]">{p.botanicalName || p.category}{p.heightCm ? ` · ${cmText(p.heightCm)}` : ""}</p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-medium tabular-nums text-[#1C1F1A]">{p.price}</span>
                  </button>
                ))}
              </div>

              <div className="mb-7">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <label htmlFor="space-zoom" className="font-medium text-[#1C1F1A]">2. Adjust viewing distance</label>
                  <span className="tabular-nums text-[#5C6158]">{zoom}%</span>
                </div>
                <input id="space-zoom" type="range" min="75" max="120" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full cursor-pointer accent-[#233829]" />
                <div className="mt-1 flex justify-between text-[11px] text-[#8C9086]"><span>Further back</span><span>Close-up</span></div>
              </div>

              {light && (
                <div className="mb-6 flex items-start gap-3 rounded-[4px] border border-[#E3DFD6] bg-[#FAF8F4] p-4">
                  <Svg className="mt-0.5 h-4 w-4 shrink-0 text-[#9E6346]"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Svg>
                  <p className="text-xs leading-relaxed text-[#5C6158]"><span className="font-medium text-[#1C1F1A]">Light:</span> {light}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[#E3DFD6] pt-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5C6158]">Price</p>
                <p className="text-xl font-medium tabular-nums text-[#1C1F1A]">{plant.price}</p>
              </div>
              <button type="button" onClick={add} className="inline-flex cursor-pointer items-center gap-2 rounded-[4px] bg-[#233829] px-6 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#18281D]">
                {added ? "✓ Added to bag" : "Add to Bag"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
