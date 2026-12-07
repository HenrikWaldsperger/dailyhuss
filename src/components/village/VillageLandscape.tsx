import { useState } from "react";
import { Hammer, Move, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VillageItemArt } from "./VillageArt";
import { GRID_COLS, GRID_ROWS, ITEM_INFO, type CatalogRow, type HouseDesign } from "@/lib/village";
import type { VillageItem } from "@/lib/village-queries";

type Selection = { type: "tile"; x: number; y: number } | { type: "item"; id: string } | null;

const spots = Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => ({
  x: i % GRID_COLS,
  y: Math.floor(i / GRID_COLS),
  left: 120 + (i % GRID_COLS) * 115 + (Math.floor(i / GRID_COLS) % 2) * 30,
  top: 205 + Math.floor(i / GRID_COLS) * 92,
}));

export function VillageLandscape({ items, catalog, selection, draft, moving, onSelect, onCancelMove }: {
  items: VillageItem[];
  catalog: CatalogRow[];
  selection: Selection;
  draft: HouseDesign | null;
  moving: boolean;
  onSelect: (x: number, y: number) => void;
  onCancelMove: () => void;
}) {
  const [building, setBuilding] = useState(items.length === 0);
  const showPlots = building || moving || selection?.type === "tile";
  return (
    <section aria-label="Dorfkarte" className="village-landscape relative min-w-0 overflow-hidden">
      <div className="absolute inset-x-4 top-4 z-20 flex items-center justify-between gap-2">
        <span className="village-label flex items-center gap-2 text-xs font-semibold"><span className="h-2 w-2 rounded-full bg-success" />{moving ? "Neuen Standort wählen" : "Dein kleines Stück Welt"}</span>
        <Button variant="secondary" size="sm" onClick={() => moving ? onCancelMove() : setBuilding(!building)} aria-pressed={showPlots}>
          {moving ? <X /> : <Hammer />}{moving ? "Abbrechen" : building ? "Bauen beenden" : "Bauen"}
        </Button>
      </div>
      <div className="village-world relative aspect-[900/640] min-w-[570px]">
        <svg viewBox="0 0 900 640" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <rect width="900" height="640" fill="var(--village-sky)" />
          <circle cx="738" cy="95" r="33" fill="var(--glow)" />
          <g fill="var(--paint-white)" opacity="0.7">
            <path d="M115 90c-12-21 12-35 26-22 9-29 51-23 53 5 22-6 35 17 20 26H115Z" />
            <path d="M495 117c-8-17 10-28 23-19 8-24 42-17 42 4 19-6 28 13 17 19h-82Z" />
          </g>
          <path d="M0 186Q110 87 260 158T560 159T900 145V640H0Z" fill="var(--village-hill)" />
          <path d="M0 248Q145 140 316 199T639 187T900 229V640H0Z" fill="var(--grass)" />
          <path d="M0 391Q158 551 400 596T900 510V640H0Z" fill="var(--grass-dark)" />
          <path d="M890 187C789 263 875 366 807 416S809 577 896 639" fill="none" stroke="var(--village-riverbank)" strokeWidth="62" />
          <path d="M890 187C789 263 875 366 807 416S809 577 896 639" fill="none" stroke="var(--water)" strokeWidth="44" />
          <g stroke="var(--glass)" strokeWidth="2" fill="none" opacity="0.8"><path d="M850 307l15-7M818 414l16-8M839 532l15 10M859 572l15 9" /></g>
          <g fill="none" stroke="var(--path)" strokeLinecap="round" strokeLinejoin="round">
            <path d="M52 597C87 535 260 579 329 533S333 390 429 374 537 273 530 229" strokeWidth="27" />
            <path d="M90 294Q368 314 754 293M115 390Q412 416 765 391M89 482Q392 507 750 481" strokeWidth="17" />
          </g>
          <g stroke="var(--wood)" strokeWidth="4"><path d="M797 439l57-5M797 457l57-5" /></g>
          <path d="M796 444l57-5v9l-57 5Z" fill="var(--paint-sand)" />
          <g fill="var(--leaf)" opacity="0.35">
            {Array.from({ length: 45 }, (_, i) => <path key={i} d={`M${35 + (i * 67) % 750} ${246 + (i * 47) % 330}l-3 -6m3 6l4 -5`} stroke="var(--leaf-dark)" strokeWidth="1.4" />)}
          </g>
          {[{ x: 15, y: 207, s: 1.1 }, { x: 49, y: 155, s: 0.8 }, { x: 729, y: 124, s: 0.7 }, { x: 773, y: 193, s: 0.8 }, { x: 5, y: 419, s: 1 }, { x: 710, y: 524, s: 1 }, { x: 40, y: 540, s: 0.65 }].map((t, i) => (
            <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s})`}>
              <rect x="33" y="36" width="8" height="38" rx="2" fill="var(--wood)" />
              <path d="M37 0L65 44H50L70 64H4L24 44H9Z" fill={i % 2 ? "var(--leaf)" : "var(--leaf-dark)"} />
              <path d="M37 7V59" stroke="var(--grass)" opacity="0.25" strokeWidth="2" />
            </g>
          ))}
          <g fill="var(--paint-rose)">{[75, 276, 597, 689].map((x) => <g key={x}><circle cx={x} cy={563 - x % 37} r="3" /><circle cx={x + 7} cy={559 - x % 37} r="3" /><circle cx={x + 3} cy={569 - x % 37} r="2" /></g>)}</g>
          <g transform="translate(442 558)"><rect x="18" y="0" width="4" height="32" fill="var(--wood)" /><path d="M0 2h55l8 10-8 10H0Z" fill="var(--paint-cream)" stroke="var(--wood)" strokeWidth="1.5" /><text x="29" y="16" textAnchor="middle" fontSize="10" fontFamily="var(--font-display)" fill="var(--foreground)">DailyHuss</text></g>
        </svg>
        {spots.map((spot) => {
          const item = items.find((i) => i.x === spot.x && i.y === spot.y);
          const category = catalog.find((c) => c.kind === item?.kind)?.category;
          const selected = selection?.type === "tile" ? selection.x === spot.x && selection.y === spot.y : selection?.type === "item" && selection.id === item?.id;
          return (
            <Button key={`${spot.x}-${spot.y}`} variant="ghost" className={`village-spot ${selected ? "is-selected" : ""} ${!item && showPlots ? "show-plot" : ""} ${!item && !showPlots ? "hidden-plot" : ""}`}
              style={{ left: `${spot.left / 9}%`, top: `${spot.top / 6.4}%` }}
              disabled={!item && !showPlots}
              aria-label={item ? ITEM_INFO[item.kind]?.name ?? item.kind : `Freier Bauplatz ${spot.x + 1}/${spot.y + 1}`}
              title={item ? ITEM_INFO[item.kind]?.name : "Bauen"}
              onClick={() => onSelect(spot.x, spot.y)}>
              <span className="village-plot" />
              {item && category ? <VillageItemArt kind={item.kind} category={category} design={selected && draft ? draft : item.design} decorations={item.decorations} className="village-object" /> : <Plus className="village-plus" />}
              {selected && <span className="village-pin">{moving ? <Move /> : item ? ITEM_INFO[item.kind]?.name : "Bauplatz"}</span>}
            </Button>
          );
        })}
      </div>
    </section>
  );
}