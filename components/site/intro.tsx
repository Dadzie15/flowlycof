"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useEffect, useRef } from "react";
import { SpriteIcon } from "./icons";

/* First-visit intro (preloader).
   - An inline script in the server HTML decides, before the first paint, whether to play it: once per
     browser session (sessionStorage), never with prefers-reduced-motion, and never if storage is
     unavailable. It marks <html data-intro="play">.
   - The overlay is in the HTML for everyone but only shown under [data-intro="play"], so without
     JavaScript it never appears. Its whole timeline, exit included, is CSS (.intro in globals.css):
     even if React never loads, it slides away on its own and never takes clicks (pointer-events: none).
   - It is aria-hidden and holds nothing focusable; the real page renders underneath it. */

const KEY = "flowlycof:intro";
/** Seconds into the intro at which the hero's own entrance starts (the overlay is lifting away). */
const HANDOFF = 1.95;
const EXIT = "introExit";

const decide = `(function(){try{var d=document.documentElement;if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(sessionStorage.getItem("${KEY}"))return;sessionStorage.setItem("${KEY}","1");d.setAttribute("data-intro","play")}catch(e){}})();`;

function exitAnimation() {
  const el = document.querySelector<HTMLElement>(".intro");
  return el?.getAnimations?.().find((a) => (a as CSSAnimation).animationName === EXIT);
}

/** How long the hero should wait before its entrance, in seconds: 0 unless the intro is playing. */
export function introDelay() {
  if (typeof document === "undefined" || document.documentElement.dataset.intro !== "play") return 0;
  const t = exitAnimation()?.currentTime;
  const elapsed = typeof t === "number" ? t / 1000 : 0;
  return Math.max(0, HANDOFF - elapsed);
}

export function Intro() {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: decide }} />;
  });

  /* Once the exit animation has finished, drop the flag so the overlay is display: none. */
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return;
    const anim = exitAnimation();
    let cancelled = false;
    const clear = () => {
      if (!cancelled) delete root.dataset.intro;
    };
    if (anim) anim.finished.then(clear, clear);
    else clear();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__inner">
        <p className="intro__brand">
          <SpriteIcon name="logo" className="intro__mark" />
          <span className="intro__word">
            Flowly<em>Cof</em>
          </span>
        </p>
        <span className="intro__line" />
        <p className="intro__tagline">
          <span className="intro__tag-1">Coffee, Reimagined.</span>
          <span className="intro__tag-2">crafted for the curious</span>
        </p>
        <p className="intro__caps">
          <span>100% Arabica</span> · <span>Slow Roasted</span>
          <span className="intro__sep"> · </span>
          <span className="intro__last">Made With Passion</span>
        </p>
      </div>
    </div>
  );
}
