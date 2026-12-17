import type { SVGProps } from "react";

/** One hidden sprite with the brand's custom symbols, rendered once in the root layout. */
export function IconSprite() {
  return (
    <svg width="0" height="0" className="sr-only" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="beanFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7A3A24" />
          <stop offset=".55" stopColor="#4A2015" />
          <stop offset="1" stopColor="#2A110A" />
        </linearGradient>
      </defs>
      <symbol id="i-bean" viewBox="0 0 40 56">
        <ellipse cx="20" cy="28" rx="17" ry="25" fill="url(#beanFill)" />
        <ellipse cx="14" cy="18" rx="5" ry="9" fill="#fff" opacity=".12" />
        <path d="M21 5c-7 8 6 17-1 25s5 15 0 21" fill="none" stroke="#1E0B06" strokeWidth="3" strokeLinecap="round" />
      </symbol>
      <symbol id="i-star" viewBox="0 0 24 24">
        <path d="M12 0c.8 6.6 5.4 11.2 12 12-6.6.8-11.2 5.4-12 12-.8-6.6-5.4-11.2-12-12C6.6 11.2 11.2 6.6 12 0z" fill="currentColor" />
      </symbol>
      <symbol id="i-logo" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="19" fill="currentColor" />
        <path d="M21 7c-7 6 6 13-1 19s3 8 1 8" fill="none" stroke="#F6F0E6" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="29" cy="12" r="2.4" fill="#C9824B" />
      </symbol>
    </svg>
  );
}

type SpriteName = "bean" | "star" | "logo";

export function SpriteIcon({ name, ...props }: { name: SpriteName } & SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" focusable="false" {...props}>
      <use href={`#i-${name}`} />
    </svg>
  );
}

export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <a className={`logo ${light ? "logo--light" : ""} ${className}`} href="#home" aria-label="FlowlyCof, back to top">
      <SpriteIcon name="logo" className="logo__mark" />
      <span className="logo__word">
        Flowly<em>Cof</em>
      </span>
    </a>
  );
}

/* Line icons for the quality values */
export function ValueIcon({ name }: { name: "bean" | "precision" | "cup" }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      {name === "bean" && (
        <>
          <ellipse cx="16" cy="16" rx="8.5" ry="12.5" transform="rotate(25 16 16)" />
          <path d="M17.5 4.5c-4.5 5 3.5 10-1 15.5s1 7 .5 8" />
        </>
      )}
      {name === "precision" && (
        <>
          <circle cx="16" cy="16" r="10" />
          <circle cx="16" cy="16" r="3.5" />
          <path d="M16 2v6M16 24v6M2 16h6M24 16h6" />
        </>
      )}
      {name === "cup" && (
        <>
          <path d="M6 13h17v6a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7v-6z" />
          <path d="M23 15h1.5a3.5 3.5 0 0 1 0 7H22" />
          <path d="M11 4c-1.5 2 1.5 3 0 5M16 4c-1.5 2 1.5 3 0 5" />
        </>
      )}
    </svg>
  );
}

/* Brand marks (lucide no longer ships brand logos) */
export function SocialIcon({ name }: { name: "Instagram" | "TikTok" | "X" | "Facebook" }) {
  switch (name) {
    case "Instagram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" />
        </svg>
      );
    case "TikTok":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M16.6 2.5c.4 2.3 1.9 3.9 4.2 4.2v3.1a7.4 7.4 0 0 1-4.2-1.3v6.6a5.9 5.9 0 1 1-5.9-5.9c.3 0 .6 0 .9.1v3.2a2.8 2.8 0 1 0 1.9 2.6V2.5h3.1z" />
        </svg>
      );
    case "X":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.2L1.9 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
        </svg>
      );
    case "Facebook":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21h3.1z" />
        </svg>
      );
  }
}
