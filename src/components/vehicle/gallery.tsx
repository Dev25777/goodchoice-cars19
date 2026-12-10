"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { PublicImage } from "@/lib/types";
import { IMAGE_CATEGORY_LABELS, type ImgCat } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { IconChevron, IconClose, IconZoom } from "@/components/ui/icons";

/** Vehicle gallery with category tabs and a full-screen, zoomable viewer. */
export function Gallery({ images, name }: { images: PublicImage[]; name: string }) {
  const cats = useMemo(() => [...new Set(images.map((i) => i.category))] as ImgCat[], [images]);
  const [cat, setCat] = useState<ImgCat | "ALL">("ALL");
  const list = cat === "ALL" ? images : images.filter((i) => i.category === cat);
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const current = list[Math.min(index, list.length - 1)];

  const go = useCallback((d: number) => {
    setZoom(false);
    setIndex((i) => (i + d + list.length) % list.length);
  }, [list.length]);

  useEffect(() => {
    if (!viewer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setViewer(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [viewer, go]);

  if (!current) return null;
  const alt = (img: PublicImage) => img.alt ?? `${name} — ${IMAGE_CATEGORY_LABELS[img.category]}`;

  return (
    <div>
      {cats.length > 1 && (
        <div className="mb-4 flex gap-6 overflow-x-auto border-b border-line text-[0.7rem] tracking-[0.18em] uppercase" role="tablist" aria-label="Photo categories">
          {(["ALL", ...cats] as const).map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} onClick={() => { setCat(c); setIndex(0); }} className={cn("-mb-px shrink-0 border-b py-3 transition-colors", cat === c ? "border-gold text-gold" : "border-transparent text-mist hover:text-white")}>
              {c === "ALL" ? `All (${images.length})` : IMAGE_CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      )}
      <button type="button" onClick={() => setViewer(true)} className="group relative block aspect-[16/10] w-full overflow-hidden bg-graphite" aria-label="Open full-screen gallery">
        <Image src={current.url} alt={alt(current)} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.02]" />
        <span className="absolute right-4 bottom-4 flex items-center gap-2 bg-obsidian/70 px-3 py-2 text-[0.62rem] tracking-[0.2em] text-white uppercase backdrop-blur">
          <IconZoom className="h-4 w-4" /> {index + 1} / {list.length}
        </span>
      </button>
      {list.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {list.slice(0, 12).map((img, i) => (
            <li key={img.id}>
              <button type="button" onClick={() => setIndex(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index} className={cn("relative block aspect-[4/3] w-full overflow-hidden ring-1 transition", i === index ? "ring-gold" : "opacity-60 ring-transparent hover:opacity-100")}>
                <Image src={img.url} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewer && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-obsidian/98" role="dialog" aria-modal="true" aria-label={`${name} photo viewer`}>
          <div className="flex h-16 items-center justify-between px-5 text-sm text-mist">
            <span className="tabular">{index + 1} / {list.length} · {IMAGE_CATEGORY_LABELS[current.category]}</span>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => setZoom((z) => !z)} className="flex items-center gap-2 hover:text-white" aria-pressed={zoom}><IconZoom className="h-5 w-5" /> {zoom ? "Fit" : "Zoom"}</button>
              <button type="button" onClick={() => setViewer(false)} aria-label="Close viewer" className="hover:text-white"><IconClose className="h-6 w-6" /></button>
            </div>
          </div>
          <div
            className={cn("relative flex-1 overflow-hidden", zoom ? "cursor-zoom-out" : "cursor-zoom-in")}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
              setZoom((z) => !z);
            }}
            onMouseMove={(e) => {
              if (!zoom) return;
              const r = e.currentTarget.getBoundingClientRect();
              setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
            }}
          >
            <Image src={current.url} alt={alt(current)} fill sizes="100vw" quality={90} className="object-contain transition-transform duration-500 ease-[var(--ease-lux)]" style={{ transform: zoom ? "scale(2.2)" : "scale(1)", transformOrigin: origin }} />
          </div>
          {list.length > 1 && (
            <div className="flex h-20 items-center justify-center gap-10">
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="p-3 text-white/70 hover:text-gold"><IconChevron dir="left" className="h-7 w-7" /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="p-3 text-white/70 hover:text-gold"><IconChevron className="h-7 w-7" /></button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
