"use client";

import { useEffect, useRef, useState } from "react";

/* The large glowing "FlowlyCof" wordmark at the bottom of the footer.
   It is decorative (the footer logo already names the brand), so the whole thing is aria-hidden.
   Three stacked copies of the text:
   - .footer__giant-glow: blurred and coloured, behind the letters; only its opacity and transform animate.
   - .footer__giant-text: the visible letters, with a static warm text-shadow.
   - .footer__giant-sweep: a light band clipped to the letters that passes across every few seconds.
   The animations run only while the footer is on screen (see .footer__giant.is-live in globals.css). */
export function FooterWordmark() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const word = (
    <>
      Flowly<em>Cof</em>
    </>
  );

  return (
    <p ref={ref} className={`footer__giant${live ? " is-live" : ""}`} aria-hidden="true">
      <span className="footer__giant-glow">{word}</span>
      <span className="footer__giant-text">{word}</span>
      <span className="footer__giant-sweep">{word}</span>
    </p>
  );
}
