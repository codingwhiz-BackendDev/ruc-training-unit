"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { LANDING_QUESTIONS } from "@/lib/portal/landing-content";
import { EASE } from "@/lib/motion";

export function Questions() {
  const [open, setOpen] = useState(0);
  const reduceMotion = useReducedMotion();
  return (
    <section
      id="faq"
      aria-labelledby="questions-heading"
      className="questions-section questions-section-refined scroll-mt-24"
    >
      <div className="faq-heading">
        <p className="eyebrow">
          <span className="eyebrow-mark" />
          Questions
        </p>
        <h2 id="questions-heading" className="section-heading">
          Good to know before you register.
        </h2>
      </div>
      <div className="faq-list-refined">
        {LANDING_QUESTIONS.map((item, index) => {
          const isOpen = open === index;
          const answerId = `faq-answer-${index}`;
          return (
            <div
              key={item.question}
              className={`faq-item ${isOpen ? "is-open" : ""}`}
            >
              <button
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setOpen(isOpen ? -1 : index)}
              >
                <span>{item.question}</span>
                <Plus aria-hidden="true" className="faq-plus" />
              </button>
              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    id={answerId}
                    role="region"
                    aria-label={item.question}
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="faq-answer"
                  >
                    <p>{item.answer}</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
