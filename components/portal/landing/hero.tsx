"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/portal/landing/magnetic";
import { SplitText } from "@/components/portal/landing/split-text";
import { PwaInstallButton } from "@/components/portal/pwa-install-button";
import { buttonVariants } from "@/components/ui/button";
import { EASE } from "@/lib/motion";

type HeroProps = { programmeNames: string[] };

export function Hero({ programmeNames }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const entrance = reduceMotion ? undefined : { duration: 0.8, ease: EASE };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="hero-section"
    >
      <motion.div
        className="hero-image-motion"
        style={reduceMotion ? undefined : { y: photoY }}
        initial={reduceMotion ? false : { scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={reduceMotion ? undefined : { duration: 1.8, ease: EASE }}
      >
        <Image
          src="/images/group-bible-study.jpg"
          alt="Students studying the Bible together"
          fill
          priority
          sizes="100vw"
          className="hero-image"
        />
      </motion.div>
      <div aria-hidden="true" className="hero-shade" />
      <div aria-hidden="true" className="hero-grain" />
      <div className="hero-content">
        <motion.div
          className="hero-copy"
          style={reduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
        >
          <motion.p
            className="hero-kicker"
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={entrance}
          >
            <span className="hero-kicker-line" /> Redeemer’s University Chapel
            of Power · Training Department
          </motion.p>
          <h1 id="hero-heading" className="hero-title hero-title-mask">
            <span className="hero-title-line">
              <SplitText text="Rooted in the Word." delay={0.1} />
            </span>
            <span className="hero-title-line hero-title-accent">
              <SplitText text="Ready to serve." delay={0.3} />
            </span>
          </h1>
          <motion.p
            className="hero-description"
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            transition={{ ...entrance, delay: 0.22 }}
          >
            Grow in God’s Word, live out your faith and serve with purpose
            through a guided Chapel of Power training programme.
          </motion.p>
          <motion.div
            className="hero-actions"
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            transition={{ ...entrance, delay: 0.3 }}
          >
            <Magnetic>
              <Link
                href="/auth/sign-up"
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                Get Started <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Magnetic>
            <Link href="#programmes" className="hero-outline-link">
              Explore Classes
            </Link>
          </motion.div>
          <PwaInstallButton />
        </motion.div>
        <div className="hero-bottom">
          <p className="hero-bottom-label">A guided journey through</p>
          <ul aria-label="Training programmes" className="hero-programmes">
            {programmeNames.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <a
            href="#department-heading"
            className="hero-scroll"
            aria-label="Scroll to discover"
          >
            <ArrowDown aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
      <div className="hero-photo-caption" aria-hidden="true">
        Faith grows in community
      </div>
    </section>
  );
}
