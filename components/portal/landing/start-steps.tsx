"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { START_STEPS } from "@/lib/portal/landing-content";
import { EASE } from "@/lib/motion";
import { SplitText } from "@/components/portal/landing/split-text";

function Step({
  step,
  index,
}: {
  step: (typeof START_STEPS)[number];
  index: number;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const active = useInView(ref, { margin: "-42% 0px -42% 0px", once: true });
  const reduceMotion = useReducedMotion();
  return (
    <motion.li
      ref={ref}
      className="step-item-refined"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay: index * 0.04, ease: EASE }}
    >
      <span className={`step-number-refined ${active ? "is-active" : ""}`}>
        {active ? "✓" : String(index + 1).padStart(2, "0")}
      </span>
      <div>
        <h3>{step.title}</h3>
        <p>{step.body}</p>
      </div>
    </motion.li>
  );
}

export function StartSteps() {
  const reduceMotion = useReducedMotion();
  return (
    <section
      id="how-it-works"
      aria-labelledby="start-heading"
      className="steps-section steps-section-refined scroll-mt-24"
    >
      <div className="steps-inner">
        <div className="steps-heading">
          <p className="eyebrow">
            <span className="eyebrow-mark" />
            How it works
          </p>
          <h2 id="start-heading" className="section-heading">
            <SplitText text="From sign-up to your first Sunday." animateOnView />
          </h2>
          <p className="section-lede">
            A clear path, with the important details kept in one place.
          </p>
        </div>
        <div className="steps-rail">
          <motion.span
            className="steps-rail-progress"
            initial={{ scaleY: reduceMotion ? 1 : 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: EASE }}
          />
        </div>
        <ol className="steps-list-refined">
          {START_STEPS.map((step, index) => (
            <Step key={step.title} step={step} index={index} />
          ))}
        </ol>
      </div>
    </section>
  );
}
