"use client";

import { ArrowRight, Pause, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { SpriteIcon } from "./icons";
import { introDelay } from "./intro";

const ease = [0.22, 1, 0.36, 1] as const;

/* Eight drifting beans. Beans 2, 5 and 7 are "far" (smaller, blurred) so the scene has depth.
   Beans 6–8 are hidden on small screens (see .pour__bean rules in globals.css). */
const beans = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  /* On a first visit the intro overlay plays first; the entrance waits until it lifts away.
     Read once, on the client (the server always gets 0; delays are not part of the markup). */
  const [wait] = useState(introDelay);

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, ease, delay: wait + delay },
        };

  /* Word-by-word, blur-to-sharp reveal for the headline. */
  const words = (text: string, start: number) =>
    text.split(" ").flatMap((word, i) => [
      /* Real spaces between the animated words, so copied text and screen readers get "a b", not "ab". */
      i > 0 ? " " : null,
      <motion.span
        key={word + i}
        className="hero__word"
        {...(reduce
          ? {}
          : {
              initial: { opacity: 0, y: 18, filter: "blur(14px)" },
              animate: { opacity: 1, y: 0, filter: "blur(0px)" },
              transition: { duration: 1, ease, delay: wait + start + i * 0.14 },
            })}
      >
        {word}
      </motion.span>,
    ]);

  return (
    <section className={`hero hero--pour ${paused ? "is-paused" : ""}`} id="home" aria-labelledby="hero-title">
      <div className="hero__glow" aria-hidden="true" />

      <div className="container hero__grid">
        <div className="hero__copy">
          <motion.p className="eyebrow" {...rise(0.05)}>
            Crafted for the curious
          </motion.p>
          <h1 className="hero__title" id="hero-title">
            <span className="hero__line">{words("Coffee,", 0.15)}</span>{" "}
            <span className="hero__line hero__line--accent">{words("Reimagined.", 0.32)}</span>
          </h1>
          <motion.p className="hero__lead" {...rise(0.5)}>
            Discover a new perspective on coffee. Carefully selected beans, thoughtfully crafted drinks, and
            unforgettable flavours — made for those who appreciate every sip.
          </motion.p>
          <motion.div className="hero__ctas" {...rise(0.6)}>
            <a className="btn btn--primary" href="#coffee">
              Explore Our Coffee
              <ArrowRight className="btn__icon" aria-hidden="true" />
            </a>
            <a className="btn btn--ghost" href="#menu">
              Order Now
            </a>
          </motion.div>
        </div>

        <motion.div
          className="pour"
          initial={reduce ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease, delay: wait + 0.45 }}
        >
          {/* A low, edge-to-edge bed of beans behind the mound (see .pour__bed). */}
          <div className="pour__bed" aria-hidden="true" />
          <Image
            className="pour__mound"
            src="/img/hero/bean-mound.webp"
            alt=""
            width={1600}
            height={353}
            sizes="(max-width: 600px) 160vw, 1240px"
            loading="eager"
          />

          {beans.map((n) => (
            <SpriteIcon key={n} name="bean" className={`pour__bean pour__bean--${n}`} />
          ))}

          {/* The stream is a stretched CSS background (see .pour__stream). It runs from the top of the
              scene, just under the buttons, down behind the cup's front wall, so the cup can bob
              without the stream ever leaving the coffee. */}
          <div className="pour__stream" aria-hidden="true" />

          <div className="pour__float">
            <Image
              className="pour__cup"
              src="/img/hero/cup.webp"
              alt=""
              width={686}
              height={503}
              sizes="(max-width: 700px) 160px, 300px"
              loading="eager"
            />
          </div>

          <p className="chip pour__chip pour__chip--a">
            <span className="chip__dot" aria-hidden="true" />
            100% Arabica
          </p>
          <p className="chip chip--b pour__chip pour__chip--b">
            <span className="chip__dot" aria-hidden="true" />
            Slow Roasted
          </p>
          <p className="chip chip--c pour__chip pour__chip--c">
            <span className="chip__dot" aria-hidden="true" />
            Made With Passion
          </p>
        </motion.div>
      </div>

      <button
        type="button"
        className="hero__motion-toggle"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play animation" : "Pause animation"}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </button>
    </section>
  );
}
