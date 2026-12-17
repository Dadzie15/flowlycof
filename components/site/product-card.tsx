"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import type { HTMLAttributes } from "react";
import type { Product } from "@/lib/content";

/* One drink in the Signature collection row.
   Two faces share the card: the photo face, and a dark "What's inside" panel that covers it when the
   card is active (hover, keyboard focus or tap; the row decides which card is active, so only one is).
   The panel stays in the accessibility tree; only its repeated name and price are aria-hidden. */
export function ProductCard({
  product,
  active,
  ...events
}: { product: Product; active: boolean } & HTMLAttributes<HTMLElement>) {
  const id = `drink-${product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <article
      {...events}
      className={`sig-card${active ? " is-active" : ""}`}
      tabIndex={0}
      aria-labelledby={id}
    >
      <div className="sig-card__face">
        <div className="sig-card__media">
          <Image
            src={product.image.src}
            alt={product.image.alt}
            width={720}
            height={900}
            sizes="(max-width: 600px) 80vw, (max-width: 960px) 280px, 340px"
            style={product.image.position ? { objectPosition: product.image.position } : undefined}
          />
          <span className="sig-card__tag">{product.tag}</span>
        </div>
        <div className="sig-card__info">
          <div>
            <h3 className="sig-card__name" id={id}>
              {product.name}
            </h3>
            <p className="sig-card__price">
              <span className="sr-only">Price: </span>
              {product.price}
            </p>
          </div>
          <span className="sig-card__arrow" aria-hidden="true">
            <ArrowUpRight />
          </span>
        </div>
      </div>

      <div className="sig-card__panel">
        <p className="sig-card__label">What&rsquo;s inside</p>
        <p className="sig-card__title" aria-hidden="true">
          {product.name}
        </p>
        <ul className="sig-card__list">
          {product.inside.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div className="sig-card__foot">
          <p className="sig-card__panel-price" aria-hidden="true">
            {product.price}
          </p>
          <a className="sig-card__order" href="#menu" aria-label={`Order ${product.name}`}>
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
