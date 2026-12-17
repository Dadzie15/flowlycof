import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import Image from "next/image";
import { Fragment } from "react";
import { contact, gallery, instagram, navLinks, products, socials, values } from "@/lib/content";
import { FooterWordmark } from "./footer-wordmark";
import { Logo, SocialIcon, SpriteIcon, ValueIcon } from "./icons";
import { MenuBoard } from "./menu-board";
import { Reveal } from "./reveal";
import { SignatureRow } from "./signature-row";
import { StoryCollage } from "./story-collage";

/* ---------- Marquee ---------- */
const marqueeItems = [
  { text: "Velvet Mocha" },
  { text: "Golden Caramel Latte", serif: true },
  { text: "Midnight Cold Brew" },
  { text: "Slow Roasted", serif: true },
  { text: "100% Arabica" },
];

export function Marquee() {
  const row = [...marqueeItems, ...marqueeItems];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row.map((m, i) => (
          <span key={i} className="marquee__item">
            <span className={m.serif ? "serif" : undefined}>{m.text}</span>
            <SpriteIcon name="star" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Section head ---------- */
function SectionHead({
  eyebrow,
  id,
  title,
  accent,
  aside,
  link,
}: {
  eyebrow: string;
  id: string;
  title: string;
  accent: string;
  aside: string;
  link: { href: string; label: string; external?: boolean };
}) {
  return (
    <header className="section-head">
      <div>
        <Reveal as="p" className="eyebrow">
          {eyebrow}
        </Reveal>
        <Reveal as="h2" className="section-title" id={id} delay={0.08}>
          {title} <em>{accent}</em>
        </Reveal>
      </div>
      <Reveal className="section-head__aside" delay={0.16}>
        <p>{aside}</p>
        <a
          className="link-arrow"
          href={link.href}
          {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {link.label}
          {link.external ? <ArrowUpRight aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
          {link.external && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
      </Reveal>
    </header>
  );
}

/* ---------- Collection ---------- */
export function Collection() {
  return (
    <section className="section collection" id="coffee" aria-labelledby="coffee-title">
      <div className="container">
        <SectionHead
          eyebrow="Signature collection"
          id="coffee-title"
          title="Six cups."
          accent="One obsession."
          aside="Our signature drinks, each built on a house espresso roasted in small batches every week."
          link={{ href: "#menu", label: "View the full menu" }}
        />
        <Reveal delay={0.1}>
          <SignatureRow products={products} />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Menu ---------- */
export function MenuSection() {
  return (
    <section className="section menu" id="menu" aria-labelledby="menu-title">
      <div className="container menu__grid">
        <div className="menu__intro">
          <Reveal as="p" className="eyebrow">
            Order ahead
          </Reveal>
          <Reveal as="h2" className="section-title" id="menu-title" delay={0.08}>
            The <em>menu.</em>
          </Reveal>
          <Reveal as="p" delay={0.16}>
            Order by phone and skip the line — your drink will be ready for pickup in about 10 minutes. Oat, almond
            and whole milk are always free.
          </Reveal>
          <Reveal className="menu__actions" delay={0.24}>
            <a className="btn btn--primary" href={contact.phoneHref}>
              <Phone className="btn__icon btn__icon--lead" aria-hidden="true" />
              Call {contact.phoneDisplay}
            </a>
            <a className="btn btn--ghost" href="#contact">
              Find the café
            </a>
          </Reveal>
          <Reveal as="p" className="menu__note" delay={0.3}>
            Online checkout is coming soon. For now, call the bar or visit us in store.
          </Reveal>
        </div>
        <Reveal className="menu__board" delay={0.12}>
          <MenuBoard />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Story ---------- */
export function Story() {
  return (
    <section className="section story" id="story" aria-labelledby="story-title">
      <div className="container story__grid">
        <StoryCollage />
        <div className="story__copy">
          <Reveal as="p" className="eyebrow">
            Our story
          </Reveal>
          <Reveal as="h2" className="section-title" id="story-title" delay={0.08}>
            More than your <em>daily</em> coffee.
          </Reveal>
          <Reveal as="p" className="story__lead" delay={0.16}>
            FlowlyCof began with a simple idea: the everyday cup deserves the same care as a special occasion.
          </Reveal>
          <Reveal as="p" delay={0.22}>
            We source thoughtfully from growers we know, roast slowly to bring out each bean&apos;s character, and
            craft every drink by hand — so your morning ritual feels a little more like a moment worth keeping.
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- Quality ---------- */
export function Quality() {
  return (
    <section className="section quality" aria-labelledby="quality-title">
      <div className="container">
        <header className="quality__head">
          <Reveal as="p" className="eyebrow">
            The FlowlyCof standard
          </Reveal>
          <Reveal as="h2" className="section-title section-title--center" id="quality-title" delay={0.08}>
            Every cup, <em>considered.</em>
          </Reveal>
        </header>
        <ul className="values">
          {values.map((v, i) => (
            <Reveal as="li" key={v.title} className="value" delay={i * 0.1}>
              <span className="value__icon" aria-hidden="true">
                <ValueIcon name={v.icon} />
              </span>
              <span className="value__num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Gallery ---------- */
export function Gallery() {
  return (
    <section className="section gallery" aria-labelledby="gallery-title">
      <div className="container">
        <SectionHead
          eyebrow="Life at the bar"
          id="gallery-title"
          title="Little moments,"
          accent="well brewed."
          aside="Slow mornings, shared cups and the quiet craft behind every pour. This is what a day at FlowlyCof looks like."
          link={{ href: instagram.href, label: `Follow ${instagram.handle} on Instagram`, external: true }}
        />
        <div className="gallery__grid">
          {gallery.map((g, i) => (
            <Reveal as="figure" key={g.key} className={`gallery__item gallery__item--${g.key}`} delay={(i % 3) * 0.08}>
              <Image src={g.src} alt={g.alt} width={g.w} height={g.h} sizes="(max-width: 960px) 50vw, 25vw" />
              <figcaption>{g.caption}</figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- CTA ---------- */
export function Cta() {
  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="container">
        <div className="cta__panel">
          <div className="cta__glow" aria-hidden="true" />
          <div className="cta__copy">
            <Reveal as="p" className="eyebrow eyebrow--light">
              Ready when you are
            </Reveal>
            <Reveal as="h2" className="cta__title" id="cta-title" delay={0.08}>
              Your next favourite cup <em>starts here.</em>
            </Reveal>
            <Reveal as="p" delay={0.16}>
              Good coffee makes ordinary moments extraordinary. Find your next favourite with FlowlyCof.
            </Reveal>
            <Reveal delay={0.24}>
              <a className="btn btn--light" href="#menu">
                Order Your Coffee
                <ArrowRight className="btn__icon" aria-hidden="true" />
              </a>
            </Reveal>
          </div>
          <Reveal as="figure" className="cta__media" delay={0.12}>
            <Image
              src="/img/cta.webp"
              alt="An iced mocha in a takeaway cup with a straw, layered chocolate and cream visible through the cup"
              width={720}
              height={900}
              sizes="(max-width: 960px) 70vw, 360px"
            />
          </Reveal>
          <SpriteIcon name="bean" className="bean cta__bean cta__bean--1" />
          <SpriteIcon name="bean" className="bean cta__bean cta__bean--2" />
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
async function copyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await copyrightYear();
  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Logo light />
            <p>
              Thoughtfully sourced, slowly roasted and carefully crafted coffee for everyday moments that deserve a
              little more.
            </p>
            <ul className="socials" aria-label="Social media">
              {socials.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.handle} on ${s.name} (opens in a new tab)`}>
                    <SocialIcon name={s.name} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav className="footer__col" aria-label="Footer">
            <h2 className="footer__heading">Explore</h2>
            <ul>
              {navLinks
                .filter((l) => l.href !== "#contact")
                .map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
            </ul>
          </nav>

          <div className="footer__col">
            <h2 className="footer__heading">Visit</h2>
            <address>
              <p className="footer__line">
                <MapPin aria-hidden="true" />
                <span>
                  {contact.addressLines[0]}
                  <br />
                  {contact.addressLines[1]}
                </span>
              </p>
              <p className="footer__line">
                <Clock aria-hidden="true" />
                <span>
                  {contact.hours.map((line, i) => (
                    <Fragment key={line}>
                      {i > 0 && <br />}
                      {line}
                    </Fragment>
                  ))}
                </span>
              </p>
            </address>
          </div>

          <div className="footer__col">
            <h2 className="footer__heading">Contact</h2>
            <ul>
              <li>
                <a className="footer__line" href={contact.phoneHref}>
                  <Phone aria-hidden="true" />
                  {contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a className="footer__line" href={`mailto:${contact.email}`}>
                  <Mail aria-hidden="true" />
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <FooterWordmark />

        <div className="footer__bottom">
          <p>&copy; {year} FlowlyCof. All rights reserved.</p>
          <a className="link-arrow link-arrow--light" href="#home">
            Back to top <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
