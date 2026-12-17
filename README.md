# FlowlyCof — Homepage

A premium coffee-brand homepage built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**,
**Tailwind CSS 4**, **shadcn/ui**, **Motion** and **React Three Fiber**.

## Run it

```bash
npm install      # first time only
npm run dev      # http://localhost:3000, reloads as you edit
```

Production build:

```bash
npm run build
npm start
```

## Project structure

```
app/
  layout.tsx            Fonts (next/font: Syne, Instrument Serif, Manrope), metadata, icon sprite
  page.tsx              The homepage, section by section
  globals.css           Tailwind + shadcn tokens mapped to the FlowlyCof palette, then the design system
  icon.svg              Favicon
components/
  ui/                   shadcn/ui components (the shadcn CLI adds new ones here)
    coffee-gravity.tsx  3D hero: coffee planet, ring of grounds, orbiting bean belt (React Three Fiber)
    tabs.tsx, button.tsx
  site/                 Homepage sections and building blocks
    site-header.tsx     Glass header, active-section nav, scroll progress bar, mobile menu
    hero.tsx            Masked headline animation, parallax labels, lazy-loaded 3D scene + photo fallback
    sections.tsx        Marquee, collection, menu, story, quality, gallery, CTA, footer
    product-card.tsx    Drink card with spring 3D tilt
    menu-board.tsx      Menu tabs (shadcn Tabs)
    story-collage.tsx   Scroll-parallax photo collage
    reveal.tsx          Scroll reveal wrapper (Motion)
    icons.tsx           Brand SVG sprite, logo, value and social icons
lib/
  content.ts            All copy, prices, menu items, contact details and gallery images
  utils.ts              shadcn `cn()` helper
public/img/             Optimized WebP photography
static-site/            The original dependency-free HTML/CSS/JS version (opens with a double-click)
```

Why `components/ui`: it is the folder shadcn's CLI writes to (see `components.json`), so components added
later with `npx shadcn@latest add <name>` land next to the existing ones and share the same `@/lib/utils`.

## Editing content

Change text, prices, menu items, phone number and images in `lib/content.ts`.
Brand colours are available as Tailwind classes (`bg-espresso`, `text-caramel`, `bg-cream`, `text-burnt`,
`bg-beige`, `bg-coffee`) and as CSS variables in `app/globals.css`.

## Notes

- Ordering: there is no checkout yet. Order buttons scroll to the Menu section, which offers
  "Call 055 755 3878" (dials +233 55 755 3878).
- Placeholders to replace before launch: email, street address, opening hours, social profile URLs,
  menu prices and the story stats.
- Set `NEXT_PUBLIC_SITE_URL` to the live domain when deploying (used for social share images).
- Motion respects `prefers-reduced-motion`; the 3D scene pauses when off screen and falls back to a photo
  when WebGL is unavailable.

## Photo credits

All photos are from [Unsplash](https://unsplash.com) under the Unsplash License. Photo IDs are listed in
`static-site/README.md`.
