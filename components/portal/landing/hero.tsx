import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

type HeroProps = {
  programmeNames: string[];
};

export function Hero({ programmeNames }: HeroProps) {
  return (
    <section aria-labelledby="hero-heading" className="hero-section">
      <Image
        src="/images/group-bible-study.jpg"
        alt="Nigerian students studying the Bible together"
        fill
        priority
        sizes="100vw"
        className="hero-image"
      />
      <div aria-hidden="true" className="hero-shade" />
      <div aria-hidden="true" className="hero-grain" />

      <div className="hero-content">
        <div className="hero-copy">
          <p
            className="hero-kicker intro-rise"
            style={{ "--delay": "0ms" } as CSSProperties}
          >
            <span className="hero-kicker-line" /> RUC Training Department
          </p>
          <h1
            id="hero-heading"
            className="hero-title intro-rise"
            style={{ "--delay": "100ms" } as CSSProperties}
          >
            Grow deeper.
            <br />
            <em>Live with purpose.</em>
          </h1>
          <p
            className="hero-description intro-rise"
            style={{ "--delay": "200ms" } as CSSProperties}
          >
            A place to know the Word, grow in faith and discover how you’re
            called to serve.
          </p>
          <div
            className="hero-actions intro-rise"
            style={{ "--delay": "300ms" } as CSSProperties}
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
          </div>
        </div>

        <div
          className="hero-bottom intro-rise"
          style={{ "--delay": "400ms" } as CSSProperties}
        >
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
