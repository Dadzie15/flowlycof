# FlowlyCof — Homepage

A static, dependency-free homepage for the FlowlyCof coffee brand.

```
index.html        Page markup (semantic sections, inline SVG icon symbols)
css/styles.css    Design tokens, components, responsive rules
js/main.js        Mobile menu, header state, scroll reveals, parallax, card tilt, menu tabs
assets/           Favicon and optimized WebP photography
```

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```
python -m http.server 5173
```

then visit http://localhost:5173.

## Notes

- Fonts: Syne (display), Instrument Serif (accents), Manrope (body), loaded from Google Fonts.
- Ordering: there is no checkout yet. All "Order" buttons scroll to the Menu section, which offers
  "Call to order" (`tel:` link) and a note that online checkout is coming soon.
- Phone: 055 755 3878 (dials +233 55 755 3878).
- Placeholder content to replace before launch: email, street address, opening
  hours, social profile URLs, menu prices and the story stats.
- Motion respects `prefers-reduced-motion`.

## Photo credits

All photos are from [Unsplash](https://unsplash.com) under the Unsplash License:

| File | Unsplash photo |
|---|---|
| hero-640.webp, hero-1200.webp | photo-1461023058943-07fcbe16d735 |
| mocha.webp | photo-1572442388796-11668a67e53d |
| latte.webp | photo-1570968915860-54d5c301fa9f |
| coldbrew.webp | photo-1521302080334-4bebac2763a6 |
| story-pour.webp | photo-1442512595331-e89e73853f31 |
| story-beans.webp | photo-1447933601403-0c6688de566e |
| story-milk.webp | photo-1541167760496-1628856ab772 |
| cta.webp | photo-1578314675249-a6910f80cc4e |
| gallery-bar.webp | photo-1453614512568-c4024d13c247 |
| gallery-plants.webp | photo-1509042239860-f550ce710b93 |
| gallery-cheers.webp | photo-1495474472287-4d71bcdd2085 |
| gallery-board.webp | photo-1497935586351-b67a49e012bf |
| gallery-espresso.webp | photo-1610889556528-9a770e32642f |
| gallery-cozy.webp | photo-1517487881594-2787fef5ebf7 |
