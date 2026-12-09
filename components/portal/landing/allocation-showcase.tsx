"use client";

import { ArrowRight, Check, Users } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { EASE } from "@/lib/motion";

const LANES = [
  { name: "Believers · Room B12", count: "04 / 12", tone: "allocation-lane-blue" },
  { name: "Baptismal · Chapel Annex", count: "03 / 10", tone: "allocation-lane-gold" },
  { name: "Workers · Hall 02", count: "02 / 08", tone: "allocation-lane-ink" },
];

const STUDENTS = [
  { lane: 0, delay: 0.05 },
  { lane: 1, delay: 0.12 },
  { lane: 2, delay: 0.19 },
  { lane: 0, delay: 0.26 },
  { lane: 1, delay: 0.33 },
  { lane: 2, delay: 0.4 },
  { lane: 0, delay: 0.47 },
  { lane: 1, delay: 0.54 },
  { lane: 0, delay: 0.61 },
];

export function AllocationShowcase() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduceMotion = useReducedMotion();

  return (
    <section ref={ref} className="allocation-section" aria-labelledby="allocation-heading">
      <div className="allocation-intro">
        <p className="eyebrow eyebrow-light"><span className="eyebrow-mark" />A calmer kind of admin</p>
        <h2 id="allocation-heading" className="section-heading">The right class, without the guesswork.</h2>
        <p className="section-lede">
          Your programme guides the match. Available seats and teacher-led classes guide the rest.
        </p>
        <div className="allocation-principles" aria-label="Allocation principles">
          <span><Check aria-hidden="true" /> Your programme</span>
          <span><Check aria-hidden="true" /> Open capacity</span>
          <span><Check aria-hidden="true" /> A real teacher</span>
        </div>
      </div>

      <div className="allocation-console" aria-label="Illustration of students being allocated to classes">
        <div className="allocation-console-topline">
          <span><span className="allocation-live-dot" />Allocation workspace</span>
          <small>Sunday · 6:45 AM</small>
        </div>
        <div className="allocation-flow">
          <div className="allocation-inbox">
            <div className="allocation-inbox-label"><Users className="size-4" /> New students</div>
            <div className="allocation-student-cloud">
              {STUDENTS.map((student, index) => (
                <motion.span
                  key={`${student.lane}-${index}`}
                  className="allocation-student"
                  initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5, x: -24 }}
                  animate={inView ? { opacity: 1, scale: 1, x: 0 } : undefined}
                  transition={{ delay: reduceMotion ? 0 : student.delay, duration: 0.45, ease: EASE }}
                  aria-label={`Student ${index + 1}`}
                >
                  {String.fromCharCode(65 + index)}
                </motion.span>
              ))}
            </div>
            <small>Programme selected at sign-up</small>
          </div>
          <motion.div
            className="allocation-arrow"
            initial={reduceMotion ? false : { opacity: 0, scaleX: 0.4 }}
            animate={inView ? { opacity: 1, scaleX: 1 } : undefined}
            transition={{ delay: reduceMotion ? 0 : 0.25, duration: 0.6, ease: EASE }}
          ><ArrowRight aria-hidden="true" /></motion.div>
          <div className="allocation-lanes">
            {LANES.map((lane, index) => (
              <motion.div
                key={lane.name}
                className={`allocation-lane ${lane.tone}`}
                initial={reduceMotion ? false : { opacity: 0, x: 18 }}
                animate={inView ? { opacity: 1, x: 0 } : undefined}
                transition={{ delay: reduceMotion ? 0 : 0.35 + index * 0.1, duration: 0.55, ease: EASE }}
              >
                <div className="allocation-lane-heading"><span>{lane.name}</span><strong>{lane.count}</strong></div>
                <div className="allocation-capacity"><span style={{ width: `${[34, 30, 25][index]}%` }} /></div>
                <small>{index === 2 ? "Head Teacher assigned" : "Teacher-led class"}</small>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="allocation-console-foot"><span>Balanced across eligible classes</span><strong>Ready for Sunday</strong></div>
      </div>
    </section>
  );
}
