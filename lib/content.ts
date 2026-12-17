// Site content for the FlowlyCof homepage. Edit copy, prices and contact details here.

export const contact = {
  phoneDisplay: "055 755 3878",
  phoneHref: "tel:+233557553878",
  email: "dadzies154@gmail.com",
  addressLines: ["Tiafa", "Ghana"],
  // Non-breaking spaces keep each time range on one line on small screens.
  hours: ["Daily\u00a0·\u00a06am\u00a0–\u00a012am"],
};

export const navLinks = [
  { href: "#home", label: "Home" },
  { href: "#coffee", label: "Our Coffee" },
  { href: "#menu", label: "Menu" },
  { href: "#story", label: "Our Story" },
  { href: "#contact", label: "Contact" },
] as const;

export type Product = {
  name: string;
  description: string;
  price: string;
  notes: string;
  tag: string;
  /** Three short lines for the card's "What's inside" panel. */
  inside: [string, string, string];
  image: { src: string; alt: string; position?: string };
};

export const products: Product[] = [
  {
    name: "Velvet Mocha",
    description: "Espresso, rich chocolate, and silky milk combined into a smooth, indulgent experience.",
    price: "GH₵60.50",
    notes: "Cocoa · Velvet · Rich",
    tag: "Hot",
    inside: ["Double shot of house espresso", "Rich dark chocolate", "Silky steamed milk"],
    image: {
      src: "/img/mocha.webp",
      alt: "Overhead view of a mocha in a white cup with a fern of latte art on a dark wooden table",
    },
  },
  {
    name: "Golden Caramel Latte",
    description: "Smooth espresso blended with creamy milk and rich caramel notes.",
    price: "GH₵65.00",
    notes: "Caramel · Creamy · Warm",
    tag: "Fan favourite",
    inside: ["Smooth house espresso", "Rich house caramel", "Creamy steamed milk"],
    image: {
      src: "/img/latte.webp",
      alt: "A caramel latte in a clear double-walled glass topped with heart latte art on a warm wooden bar",
    },
  },
  {
    name: "Midnight Cold Brew",
    description: "Slow-steeped coffee with a bold, refreshing finish.",
    price: "GH₵55.00",
    notes: "Bold · Smooth · Crisp",
    tag: "Iced",
    inside: ["Slow-steeped for 18 hours", "Served over ice", "Bold, crisp finish"],
    image: {
      src: "/img/coldbrew.webp",
      alt: "Dark cold brew in a clear glass mug casting a long amber shadow across a pale surface",
      position: "62% 50%",
    },
  },
  {
    name: "Flat White",
    description: "A double ristretto under a thin layer of velvety micro-foam.",
    price: "GH₵51.50",
    notes: "Velvet · Strong · Short",
    tag: "Hot",
    inside: ["Double ristretto shot", "Velvety micro-foam", "Short, strong and smooth"],
    image: {
      src: "/img/gallery-plants.webp",
      alt: "Flat whites with rosetta latte art on a wooden table among green plants",
    },
  },
  {
    name: "Iced Caramel Cloud",
    description: "Cold brew crowned with a soft caramel cold foam.",
    price: "GH₵62.50",
    notes: "Caramel · Airy · Chilled",
    tag: "Iced",
    inside: ["Slow-steeped cold brew", "Caramel cold foam", "Poured over ice"],
    image: {
      src: "/img/cta.webp",
      alt: "An iced coffee in a takeaway cup with a straw, layered coffee and cream visible through the cup",
    },
  },
  {
    name: "Espresso Tonic",
    description: "A double shot over sparkling tonic with a twist of orange peel.",
    price: "GH₵58.00",
    notes: "Bright · Citrus · Fizz",
    tag: "Sparkling",
    inside: ["Double shot of espresso", "Chilled sparkling tonic", "Twist of orange peel"],
    image: {
      src: "/img/hero-1200.webp",
      alt: "Espresso swirling down through a tall iced glass on a café bar",
    },
  },
];

export type MenuItem = { name: string; description: string; price: string };

export const menu: { id: string; label: string; items: MenuItem[] }[] = [
  {
    id: "hot",
    label: "Hot",
    items: [
      { name: "Velvet Mocha", description: "Espresso, dark chocolate, silky milk", price: "GH₵60.50" },
      { name: "Golden Caramel Latte", description: "Espresso, house caramel, steamed milk", price: "GH₵65.00" },
      { name: "Flat White", description: "Double ristretto, micro-foam", price: "GH₵51.50" },
      { name: "Cortado", description: "Equal parts espresso and warm milk", price: "GH₵47.00" },
      { name: "Espresso", description: "Our seasonal house blend", price: "GH₵36.00" },
    ],
  },
  {
    id: "cold",
    label: "Cold",
    items: [
      { name: "Midnight Cold Brew", description: "Steeped 18 hours, served over ice", price: "GH₵55.00" },
      { name: "Iced Caramel Cloud", description: "Cold brew, caramel cold foam", price: "GH₵62.50" },
      { name: "Espresso Tonic", description: "Double shot, tonic, orange peel", price: "GH₵58.00" },
      { name: "Iced Velvet Mocha", description: "Chocolate, espresso, cold milk", price: "GH₵62.50" },
    ],
  },
  {
    id: "bakery",
    label: "Bakery",
    items: [
      { name: "Butter Croissant", description: "Laminated daily in house", price: "GH₵40.50" },
      { name: "Cardamom Bun", description: "Brown sugar, toasted cardamom", price: "GH₵46.00" },
      { name: "Espresso Banana Bread", description: "Walnut crumb, espresso glaze", price: "GH₵43.50" },
      { name: "Salted Cocoa Cookie", description: "Dark chocolate, flaky salt", price: "GH₵36.00" },
    ],
  },
];

export const values = [
  { title: "Carefully Selected", text: "Quality beans chosen for their flavour and character.", icon: "bean" },
  { title: "Crafted With Precision", text: "Every cup prepared with attention to detail.", icon: "precision" },
  { title: "Made to Be Enjoyed", text: "Memorable coffee for everyday moments.", icon: "cup" },
] as const;

export const gallery = [
  { key: "bar", src: "/img/gallery-bar.webp", w: 1200, h: 700, caption: "The bar", alt: "A bright café bar with pendant lights, a chalkboard menu and an espresso machine on the counter" },
  { key: "plants", src: "/img/gallery-plants.webp", w: 700, h: 1000, caption: "Latte art, daily", alt: "Three cappuccinos with rosetta latte art on a wooden table surrounded by green plants" },
  { key: "cheers", src: "/img/gallery-cheers.webp", w: 900, h: 900, caption: "Shared cups", alt: "Friends raising cups of latte and iced coffee together over a table" },
  { key: "board", src: "/img/gallery-board.webp", w: 900, h: 700, caption: "From bean to cup", alt: "A portafilter, ground coffee, whole beans and a latte laid out on a rustic wooden board" },
  { key: "espresso", src: "/img/gallery-espresso.webp", w: 700, h: 700, caption: "The perfect shot", alt: "A single espresso with golden crema in a small glass on a saucer" },
  { key: "cozy", src: "/img/gallery-cozy.webp", w: 700, h: 1000, caption: "Slow mornings", alt: "A latte on a marble tray beside dried flowers on soft white linen" },
] as const;

export const instagram = {
  handle: "@1real_unclesam",
  href: "https://instagram.com/1real_unclesam",
};

export const socials = [{ name: "Instagram", href: instagram.href, handle: instagram.handle }] as const;
