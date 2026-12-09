import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight, BookOpen, CalendarDays } from "lucide-react";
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
            <span className="hero-kicker-line" /> Redeemer’s University Chapel
            of Power · Training Department
          </p>
          <h1
            id="hero-heading"
            className="hero-title intro-rise"
            style={{ "--delay": "100ms" } as CSSProperties}
          >
            Rooted in the Word.
            <br />
            <em>Ready to serve.</em>
          </h1>
          <p
            className="hero-description intro-rise"
            style={{ "--delay": "200ms" } as CSSProperties}
          >
            The Training Department of Redeemer’s University Chapel of Power
            equips students to grow in God’s Word, live out their faith and
            serve with purpose.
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
          className="hero-float-card hero-float-card-one intro-rise"
          style={{ "--delay": "260ms" } as CSSProperties}
        >
          <span className="hero-card-icon">
            <BookOpen aria-hidden="true" className="size-4" />
          </span>
          <span>
            <strong>Learn together</strong>
            <small>Scripture · Community · Growth</small>
          </span>
        </div>
        <div
          className="hero-float-card hero-float-card-two intro-rise"
          style={{ "--delay": "360ms" } as CSSProperties}
        >
          <CalendarDays aria-hidden="true" className="size-4" />
          <span>
            <strong>Sunday sessions</strong>
            <small>Find your place to belong</small>
          </span>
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
