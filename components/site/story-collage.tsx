"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

/** Story photos that drift at different speeds as the section scrolls past. */
export function StoryCollage() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const slow = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [30, -30]);
  const fast = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [70, -70]);
  const spin = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-20, 20]);

  return (
    <div className="story__collage" ref={ref} aria-label="Moments from the FlowlyCof bar" role="group">
      <motion.figure className="story__img story__img--tall" style={{ y: slow }}>
        <Image
          src="/img/story-pour.webp"
          alt="A barista slowly pouring hot water from a gooseneck kettle into a pour-over brewer"
          width={800}
          height={1000}
          sizes="(max-width: 960px) 62vw, 30vw"
        />
      </motion.figure>
      <motion.figure className="story__img story__img--round" style={{ y: fast, rotate: spin }}>
        <Image
          src="/img/story-beans.webp"
          alt="Close-up of freshly roasted coffee beans with a glossy, chestnut-brown finish"
          width={600}
          height={600}
          sizes="(max-width: 960px) 38vw, 18vw"
        />
      </motion.figure>
      <motion.figure className="story__img story__img--wide" style={{ y: fast }}>
        <Image
          src="/img/story-milk.webp"
          alt="Steamed milk being poured into a cappuccino held in a hand, forming latte art"
          width={900}
          height={640}
          sizes="(max-width: 960px) 58vw, 28vw"
        />
      </motion.figure>
      <motion.p className="story__stamp" aria-hidden="true" style={{ y: slow }}>
        Est.
        <br />
        <strong>2026</strong>
      </motion.p>
    </div>
  );
}
