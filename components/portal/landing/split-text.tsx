"use client";

import { Fragment } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { EASE } from "@/lib/motion";

type SplitTextProps = {
  text: string;
  delay?: number;
  animateOnView?: boolean;
  className?: string;
};

const wordVariants: Variants = {
  hidden: { y: "105%", rotate: 8, opacity: 0, filter: "blur(10px)" },
  visible: {
    y: "0%",
    rotate: 0,
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: EASE },
  },
};

export function SplitText({
  text,
  delay = 0,
  animateOnView = false,
  className = "",
}: SplitTextProps) {
  const reduceMotion = useReducedMotion();
  const words = text.split(" ");
  const containerVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.045, delayChildren: delay } },
  };
  const trigger = animateOnView
    ? { whileInView: "visible", viewport: { once: true, amount: 0.6 } }
    : { animate: "visible" };

  return (
    <motion.span
      className={`split-text ${className}`}
      variants={containerVariants}
      initial={reduceMotion ? false : "hidden"}
      {...trigger}
    >
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="split-word">
            <motion.span className="split-word-inner" variants={wordVariants}>
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </motion.span>
  );
}
