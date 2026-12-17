"use client";

import { ArrowRight } from "lucide-react";
import { motion, useScroll, useSpring } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { navLinks } from "@/lib/content";
import { Logo } from "./icons";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#home");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  /* Glass state + hide on scroll down, show on scroll up */
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 400 && y > lastY + 4) setHidden(true);
      else if (y < lastY - 4 || y <= 400) setHidden(false);
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Highlight the section in view */
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const closeMenu = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus({ preventScroll: true });
  }, []);

  /* Mobile menu: scroll lock, Escape, focus trap, close on desktop resize */
  useEffect(() => {
    document.body.classList.toggle("is-locked", open);
    if (!open) return;
    const firstLink = menuRef.current?.querySelector<HTMLElement>("a");
    const t = window.setTimeout(() => firstLink?.focus({ preventScroll: true }), 250);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
      if (e.key !== "Tab" || !menuRef.current || !toggleRef.current) return;
      const focusables = [toggleRef.current, ...menuRef.current.querySelectorAll<HTMLElement>("a, button")];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 961px)");
    const onMq = () => mq.matches && closeMenu(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      document.body.classList.remove("is-locked");
    };
  }, [open, closeMenu]);

  const headerClass = ["site-header", scrolled && "is-scrolled", hidden && !open && "is-hidden"]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />

      <header className={headerClass} onFocus={() => setHidden(false)}>
        <div className="container site-header__inner">
          <Logo />

          <nav className="nav" aria-label="Primary">
            <ul className="nav__list">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a
                    className={`nav__link ${active === l.href ? "is-active" : ""}`}
                    href={l.href}
                    aria-current={active === l.href ? "location" : undefined}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <a className="btn btn--primary btn--sm site-header__cta" href="#menu">
            Order Now
            <ArrowRight className="btn__icon" aria-hidden="true" />
          </a>

          <button
            ref={toggleRef}
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => (open ? closeMenu() : setOpen(true))}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span className="menu-toggle__bar" aria-hidden="true" />
            <span className="menu-toggle__bar" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        className={`mobile-menu ${open ? "is-open" : ""}`}
        inert={!open}
        onClick={(e) => (e.target as HTMLElement).closest("a") && closeMenu(false)}
      >
        <nav className="mobile-menu__nav" aria-label="Mobile">
          <ol className="mobile-menu__list">
            {navLinks.map((l, i) => (
              <li key={l.href}>
                <a href={l.href}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mobile-menu__foot">
          <a className="btn btn--primary btn--block" href="#menu">
            Order Now
            <ArrowRight className="btn__icon" aria-hidden="true" />
          </a>
          <p>Open daily · 7am – 8pm</p>
        </div>
      </div>
    </>
  );
}
