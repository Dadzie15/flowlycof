"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Product } from "@/lib/content";
import { ProductCard } from "./product-card";

const noop = () => () => {};
/** false on the server and during hydration, true once React runs in the browser. */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/* The Signature collection as a sideways-scrolling row with a progress bar.
   Only one card shows its dark panel at a time:
   - mouse: the hovered card;
   - keyboard: the focused card (or the card holding the focused Order link);
   - touch or pen: a tap toggles a card, and a tap anywhere outside the cards resets it.
   Without JavaScript, CSS falls back to :hover and :focus-within (see .sig-row:not([data-js])). */
export function SignatureRow({ products }: { products: Product[] }) {
  const hydrated = useHydrated();
  const [active, setActive] = useState<number | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const pointerType = useRef("mouse");
  const focused = useRef<number | null>(null);

  /* Progress = how much of the row has been seen, so the bar is never empty and is full at the end. */
  const update = useCallback(() => {
    const track = trackRef.current;
    const bar = barRef.current;
    if (!track || !bar) return;
    const max = track.scrollWidth - track.clientWidth;
    const seen = track.scrollWidth > 0 ? (track.scrollLeft + track.clientWidth) / track.scrollWidth : 1;
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, seen))})`;
    const start = track.scrollLeft <= 2;
    const end = track.scrollLeft >= max - 2;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(track);
    return () => ro.disconnect();
  }, [update]);

  /* A tap or click anywhere outside the cards resets the active card. */
  useEffect(() => {
    if (active === null) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest(".sig-card")) setActive(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [active]);

  const step = (dir: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(".sig-card");
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="sig-row" data-js={hydrated ? "" : undefined}>
      <div className="sig-row__track" ref={trackRef} onScroll={update}>
        {products.map((p, i) => (
          <ProductCard
            key={p.name}
            product={p}
            active={active === i}
            onPointerDown={(e) => {
              pointerType.current = e.pointerType;
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActive(i);
            }}
            onPointerLeave={(e) => {
              /* Hand the dark state back to the keyboard-focused card, if there is one. */
              if (e.pointerType === "mouse") setActive((cur) => (cur === i ? focused.current : cur));
            }}
            onFocus={(e) => {
              if (!e.target.matches(":focus-visible")) return;
              focused.current = i;
              setActive(i);
            }}
            onBlur={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
              focused.current = null;
              setActive((cur) => (cur === i ? null : cur));
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setActive(null);
            }}
            onClick={(e) => {
              if (pointerType.current === "mouse") return;
              /* On an open card, let a tap on the Order link follow the link. */
              if (active === i && (e.target as Element).closest("a")) return;
              setActive((cur) => (cur === i ? null : i));
            }}
          />
        ))}
      </div>

      <div className="sig-row__foot">
        <div className="sig-row__progress" aria-hidden="true">
          <span className="sig-row__bar" ref={barRef} />
        </div>
        {hydrated && (
          <div className="sig-row__nav">
            <button type="button" onClick={() => step(-1)} disabled={edges.start} aria-label="Previous drinks">
              <ArrowLeft aria-hidden="true" />
            </button>
            <button type="button" onClick={() => step(1)} disabled={edges.end} aria-label="Next drinks">
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
