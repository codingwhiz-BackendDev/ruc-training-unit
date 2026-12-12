"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EASE } from "@/lib/motion";
import { SplitText } from "@/components/portal/landing/split-text";
import type { Programme } from "@/lib/portal/types";
import type { ProgrammeStory } from "@/lib/portal/landing-content";

type JourneyProps = {
  programmes: Programme[];
  stories: Record<string, ProgrammeStory>;
};

function Station({
  programme,
  story,
  index,
}: {
  programme: Programme;
  story: ProgrammeStory;
  index: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, { margin: "-45% 0px -45% 0px", once: false });
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      ref={ref}
      className={`journey-station ${index % 2 ? "journey-station-reverse" : ""}`}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: EASE }}
    >
      <motion.span
        className={`journey-dot ${active ? "is-active" : ""}`}
        animate={reduceMotion ? undefined : { scale: active ? 1.15 : 1 }}
        transition={{ duration: 0.2, ease: EASE }}
        aria-hidden="true"
      />
      <div className="journey-image">
        <Image
          src={story.image}
          alt={story.imageAlt}
          fill
          sizes="(min-width: 900px) 38vw, 90vw"
        />
      </div>
      <div className="journey-content">
        <span className="journey-index">0{index + 1}</span>
        <p className="programme-audience">{story.audience}</p>
        <h3>{programme.name}</h3>
        <p className="journey-description">{programme.description}</p>
        <dl className="journey-details">
          <div>
            <dt>Duration</dt>
            <dd>{story.duration}</dd>
          </div>
          <div>
            <dt>Prerequisite</dt>
            <dd>{story.prerequisite}</dd>
          </div>
          <div>
            <dt>Outcome</dt>
            <dd>{story.outcome}</dd>
          </div>
          <div>
            <dt>Next start</dt>
            <dd>{story.nextStart}</dd>
          </div>
        </dl>
        <div className="journey-explore">
          <span>What you’ll explore</span>
          <ul>
            {story.learns.map((item) => (
              <li key={item}>
                <Check aria-hidden="true" className="size-3" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <Link
          href={`/auth/sign-up?programme=${programme.id}`}
          className={buttonVariants({ size: "lg" })}
        >
          Join this class <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </motion.article>
  );
}

export function Journey({ programmes, stories }: JourneyProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 70%", "end 35%"],
  });
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const reduceMotion = useReducedMotion();
  return (
    <section
      id="programmes"
      aria-labelledby="journey-heading"
      className="journey-section scroll-mt-24"
    >
      <div className="journey-header">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-mark" />
            The journey
          </p>
          <h2 id="journey-heading" className="section-heading">
            <SplitText text="Three steps. One steady walk." animateOnView />
          </h2>
          <p className="section-lede">
            Choose the place that fits your season. Each programme gives you a
            practical next step in learning and service.
          </p>
        </div>
        <span className="journey-label">
          Believers <span /> Baptismal <span /> Workers
        </span>
      </div>
      <div ref={railRef} className="journey-rail-wrap">
        <svg
          className="journey-rail"
          viewBox="0 0 100 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M50 0 C50 120 50 180 50 300 S50 480 50 620 S50 820 50 1000"
            pathLength="1"
            className="journey-rail-base"
          />
          <motion.path
            d="M50 0 C50 120 50 180 50 300 S50 480 50 620 S50 820 50 1000"
            pathLength="1"
            className="journey-rail-progress"
            initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={reduceMotion ? { pathLength: 1 } : undefined}
            style={reduceMotion ? undefined : { pathLength }}
          />
        </svg>
        <div className="journey-stations">
          {programmes.map((programme, index) => {
            const story = stories[programme.id];
            return story ? (
              <Station
                key={programme.id}
                programme={programme}
                story={story}
                index={index}
              />
            ) : null;
          })}
        </div>
      </div>
    </section>
  );
}
