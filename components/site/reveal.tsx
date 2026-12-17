"use client";

import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

type Tag = "div" | "p" | "h2" | "h3" | "li" | "figure" | "header" | "dl" | "span" | "article" | "a";

type RevealProps = {
  as?: Tag;
  delay?: number;
  y?: number;
  className?: string;
  style?: CSSProperties;
  id?: string;
  href?: string;
  children?: ReactNode;
};

const ease = [0.22, 1, 0.36, 1] as const;

/** Fades, lifts and un-blurs its content the first time it scrolls into view. */
export function Reveal({ as = "div", delay = 0, y = 28, children, ...rest }: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      {...rest}
      initial={reduce ? false : { opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </Comp>
  );
}
