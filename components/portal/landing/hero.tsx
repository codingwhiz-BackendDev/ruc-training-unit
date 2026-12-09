"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { PwaInstallButton } from "@/components/portal/pwa-install-button";
import { buttonVariants } from "@/components/ui/button";
import { EASE } from "@/lib/motion";

type HeroProps = { programmeNames: string[] };

export function Hero({ programmeNames }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const entrance = reduceMotion ? undefined : { duration: 0.8, ease: EASE };

  return (
    <section aria-labelledby="hero-heading" className="hero-section">
      <motion.div
        className="hero-image-motion"
        initial={reduceMotion ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={reduceMotion ? undefined : { duration: 1.4, ease: EASE }}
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
            <motion.span
              className="hero-title-line"
              initial={reduceMotion ? false : { y: "100%" }}
              animate={{ y: 0 }}
              transition={{ ...entrance, delay: 0.08 }}
            >
              Rooted in the Word.
            </motion.span>
            <motion.span
              className="hero-title-line hero-title-accent"
              initial={reduceMotion ? false : { y: "100%" }}
              animate={{ y: 0 }}
              transition={{ ...entrance, delay: 0.16 }}
            >
              Ready to serve.
            </motion.span>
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
            <Link
              href="/auth/sign-up"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              Get Started <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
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
