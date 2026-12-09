import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  CalendarDays,
  HeartHandshake,
  UsersRound,
} from "lucide-react";
import { ProgrammeCard } from "@/components/portal/programme-card";
import { Hero } from "@/components/portal/landing/hero";
import { Questions } from "@/components/portal/landing/questions";
import { StartSteps } from "@/components/portal/landing/start-steps";
import { DashboardShowcase } from "@/components/portal/landing/dashboard-showcase";
import { SiteHeader } from "@/components/portal/site-header";
import { buttonVariants } from "@/components/ui/button";
import { PROGRAMME_STORIES, START_STEPS } from "@/lib/portal/landing-content";
import type { ProgrammeId } from "@/lib/portal/constants";
import type { Programme } from "@/lib/portal/types";
import { createClient } from "@/lib/supabase/server";

const reasons = [
  {
    number: "01",
    title: "Build a grounded faith",
    body: "Explore Scripture and the foundations of Christian living in a welcoming, guided setting.",
    icon: BookOpen,
  },
  {
    number: "02",
    title: "Learn in community",
    body: "Ask questions, share perspective and grow alongside people on the same journey.",
    icon: UsersRound,
  },
  {
    number: "03",
    title: "Find your place to serve",
    body: "Discover the purpose, character and practical skills that help you serve with confidence.",
    icon: HeartHandshake,
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("programmes")
    .select("*")
    .order("sort_order");
  const programmes = (data ?? []) as Programme[];

  return (
    <div className="flex min-h-dvh flex-col overflow-clip">
      <SiteHeader />
      <main className="flex-1">
        <Hero programmeNames={programmes.map((programme) => programme.name)} />

        <section
          aria-labelledby="department-heading"
          className="department-section"
        >
          <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div className="reveal-copy max-w-xl space-y-6">
              <p className="eyebrow">
                <span className="eyebrow-mark" />
                Redeemer’s University Chapel of Power
              </p>
              <h2 id="department-heading" className="section-heading">
                Rooted in the Word.{" "}
                <span className="text-primary">Ready to serve.</span>
              </h2>
              <p className="max-w-lg text-lg leading-8 text-muted-foreground">
                The Training Department at Redeemer’s University Chapel of Power
                helps students build a strong foundation in the Word, understand
                the life of the church and grow into purposeful service.
              </p>
              <p className="max-w-lg leading-7 text-muted-foreground">
                Find a class for your season, learn with a dedicated teacher and
                take your next step in a community that wants to see you
                flourish.
              </p>
              <Link href="#programmes" className="text-link">
                Discover the programmes{" "}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <div
                className="department-stats"
                aria-label="Training at a glance"
              >
                <div className="stat-item">
                  <strong className="stat-value">{programmes.length}</strong>
                  <span>learning programmes</span>
                </div>
                <div className="stat-item">
                  <strong className="stat-value">{START_STEPS.length}</strong>
                  <span>simple steps to start</span>
                </div>
                <div className="stat-item">
                  <strong className="stat-value">Weekly</strong>
                  <span>Sunday sessions</span>
                </div>
              </div>
            </div>
            <figure className="department-image reveal-image">
              <Image
                src="/images/nigerian-classroom.jpg"
                alt="Nigerian students gathered in a classroom for learning"
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
              />
              <figcaption className="image-caption">
                <span className="caption-icon">
                  <BookOpen aria-hidden="true" className="size-4" />
                </span>
                <span>
                  <strong>Learn with purpose</strong>
                  <small>Rooted in Scripture. Made for life.</small>
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section
          id="programmes"
          aria-labelledby="programmes-heading"
          className="programmes-section scroll-mt-24"
        >
          <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 md:py-28">
            <div className="section-intro reveal-copy">
              <div className="max-w-2xl space-y-5">
                <p className="eyebrow">
                  <span className="eyebrow-mark" />
                  Find your next step
                </p>
                <h2 id="programmes-heading" className="section-heading">
                  Three programmes.
                  <br className="hidden sm:block" /> One journey of growth.
                </h2>
                <p className="max-w-xl text-lg leading-8 text-muted-foreground">
                  Wherever you are in your walk, there is a place to learn, ask
                  questions and move forward.
                </p>
              </div>
              <span className="section-index" aria-hidden="true">
                01 <span /> 03
              </span>
            </div>

            <div className="mt-10 divide-y divide-border/80">
              {programmes.map((programme, index) => {
                const story = PROGRAMME_STORIES[programme.id as ProgrammeId];
                return story ? (
                  <ProgrammeCard
                    key={programme.id}
                    programme={programme}
                    story={story}
                    reverse={index % 2 === 1}
                  />
                ) : null;
              })}
            </div>
          </div>
        </section>

        <StartSteps />

        <DashboardShowcase />

        <section aria-labelledby="why-heading" className="why-section">
          <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 md:py-28">
            <div className="section-intro reveal-copy">
              <div className="max-w-2xl space-y-5">
                <p className="eyebrow">
                  <span className="eyebrow-mark" />
                  More than a class
                </p>
                <h2 id="why-heading" className="section-heading">
                  A little time in the Word can shape everything.
                </h2>
              </div>
              <p className="max-w-sm text-base leading-7 text-muted-foreground">
                Make space for questions, deeper understanding and the kind of
                growth you carry with you.
              </p>
            </div>
            <div className="reason-list">
              {reasons.map(({ number, title, body, icon: Icon }) => (
                <article className="reason-item reveal-copy" key={number}>
                  <span className="reason-number">{number}</span>
                  <div className="reason-icon">
                    <Icon aria-hidden="true" className="size-5" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-semibold">{title}</h3>
                    <p className="max-w-md leading-7 text-muted-foreground">
                      {body}
                    </p>
                  </div>
                  <ArrowDownRight
                    aria-hidden="true"
                    className="reason-arrow size-5"
                  />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="teachers"
          aria-labelledby="teacher-heading"
          className="teacher-section scroll-mt-24"
        >
          <div className="teacher-image" aria-hidden="true">
            <Image
              src="/images/group-bible-study.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="teacher-image-shade" />
            <span className="teacher-image-note">
              <CalendarDays aria-hidden="true" className="size-4" /> Serve with
              purpose
            </span>
          </div>
          <div className="teacher-copy reveal-copy">
            <p className="eyebrow eyebrow-light">
              <span className="eyebrow-mark" />
              For those called to serve
            </p>
            <h2 id="teacher-heading" className="section-heading">
              Help someone else find their footing.
            </h2>
            <p className="max-w-lg text-lg leading-8 text-deep-foreground/75">
              Patient teachers make a lasting difference. Share what you’ve
              learned, encourage others and help build a stronger community of
              faith.
            </p>
            <p className="max-w-lg leading-7 text-deep-foreground/65">
              Registered students can apply to teach from their dashboard.
              Applications are reviewed by the Training Department.
            </p>
            <Link
              href="/auth/sign-up"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              Become a Teacher{" "}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>

        <Questions />

        <section
          id="register"
          aria-labelledby="cta-heading"
          className="final-cta scroll-mt-24"
        >
          <div className="cta-decoration" aria-hidden="true">
            RUC
          </div>
          <div className="reveal-copy mx-auto flex w-full max-w-7xl flex-col items-start gap-9 px-5 py-20 sm:px-8 md:py-28 lg:flex-row lg:items-end lg:justify-between">
            <div className="relative max-w-2xl space-y-5">
              <p className="eyebrow eyebrow-light">
                <span className="eyebrow-mark" />
                Your next chapter starts here
              </p>
              <h2 id="cta-heading" className="section-heading">
                Take the next step in your faith.
              </h2>
              <p className="max-w-xl text-lg leading-8 text-deep-foreground/75">
                Choose your programme, create your account and we’ll help you
                find your class.
              </p>
            </div>
            <div className="relative flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/auth/sign-up"
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                Get Started <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link href="#programmes" className="cta-secondary-link">
                Explore Classes
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="footer-brand">
            <span className="brand-logo-frame footer-logo-frame">
              <Image
                src="/images/redeemers-university-logo.png"
                alt=""
                width={42}
                height={36}
              />
            </span>
            <span>
              <strong>Redeemer’s University</strong>
              <small>Chapel of Power · Training Department</small>
            </span>
          </Link>
          <nav aria-label="Footer" className="footer-links">
            <Link href="#programmes">Programmes</Link>
            <Link href="#how-it-works">How it works</Link>
            <Link href="#teachers">Teach with us</Link>
            <Link href="/auth/login">Sign in</Link>
          </nav>
          <p className="text-sm text-muted-foreground">
            Redeemer’s University Chapel of Power · Training Department
          </p>
        </div>
      </footer>
    </div>
  );
}
