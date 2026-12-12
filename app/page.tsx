import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarDays } from "lucide-react";
import "./landing-motion.css";
import { AllocationShowcase } from "@/components/portal/landing/allocation-showcase";
import { DashboardShowcase } from "@/components/portal/landing/dashboard-showcase";
import { LandingFooter } from "@/components/portal/landing/footer";
import { Hero } from "@/components/portal/landing/hero";
import { Journey } from "@/components/portal/landing/journey";
import { Marquee } from "@/components/portal/landing/marquee";
import { Questions } from "@/components/portal/landing/questions";
import { ScrollProgress } from "@/components/portal/landing/scroll-progress";
import { SplitText } from "@/components/portal/landing/split-text";
import { StartSteps } from "@/components/portal/landing/start-steps";
import { Testimonials } from "@/components/portal/landing/testimonials";
import { Welcome } from "@/components/portal/landing/welcome";
import { SiteHeader } from "@/components/portal/site-header";
import { buttonVariants } from "@/components/ui/button";
import { PROGRAMME_STORIES } from "@/lib/portal/landing-content";
import type { Programme } from "@/lib/portal/types";
import { createClient } from "@/lib/supabase/server";

type HomePageProps = {
  searchParams: Promise<{ code?: string }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const { code } = await searchParams;
  const supabase = await createClient();
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    redirect(error ? "/auth/error" : "/student");
  }
  const { data } = await supabase
    .from("programmes")
    .select("*")
    .order("sort_order");
  const programmes = (data ?? []) as Programme[];
  const programmeNames = programmes.map((programme) => programme.name);

  return (
    <div className="landing-page flex min-h-dvh flex-col overflow-clip">
      <ScrollProgress />
      <SiteHeader />
      <main className="flex-1">
        <Hero programmeNames={programmeNames} />
        <Marquee items={programmeNames} />
        <Welcome />
        <Journey programmes={programmes} stories={PROGRAMME_STORIES} />
        <AllocationShowcase />
        <StartSteps />
        <DashboardShowcase />
        <Testimonials />
        <section
          id="teachers"
          aria-labelledby="teacher-heading"
          className="teacher-section teacher-section-refined scroll-mt-24"
        >
          <div className="teacher-image">
            <Image
              src="/images/training-hero.png"
              alt="Students studying together with an open Bible"
              fill
              sizes="(min-width: 900px) 50vw, 100vw"
              loading="lazy"
              className="object-cover"
            />
            <div className="teacher-image-shade" />
            <span className="teacher-image-note">
              <CalendarDays aria-hidden="true" className="size-4" /> Serve with
              purpose
            </span>
          </div>
          <div className="teacher-copy">
            <p className="eyebrow eyebrow-light">
              <span className="eyebrow-mark" />
              For those called to serve
            </p>
            <h2 id="teacher-heading" className="section-heading">
              <SplitText
                text="Help someone else find their footing."
                animateOnView
              />
            </h2>
            <p className="teacher-lede">
              Patient teachers make a lasting difference. Share what you’ve
              learned, encourage others and help build a stronger community of
              faith.
            </p>
            <div className="teacher-roles">
              <div>
                <span>01</span>
                <strong>Head Teacher</strong>
                <p>
                  Guide the class, steward each session and help students grow.
                </p>
              </div>
              <div>
                <span>02</span>
                <strong>Assistant Teacher</strong>
                <p>
                  Support the teacher, welcome students and help the class run
                  well.
                </p>
              </div>
            </div>
            <p className="teacher-note">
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
          className="final-cta final-cta-refined scroll-mt-24"
        >
          <div className="cta-decoration" aria-hidden="true">
            RUC
          </div>
          <div className="final-cta-inner">
            <div>
              <p className="eyebrow eyebrow-light">
                <span className="eyebrow-mark" />
                Your next chapter starts here
              </p>
              <h2 id="cta-heading" className="section-heading">
                <SplitText
                  text="Take the next step in your faith."
                  animateOnView
                />
              </h2>
              <p className="section-lede">
                Choose your programme, create your account and we’ll help you
                find your class.
              </p>
            </div>
            <div className="final-cta-actions">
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
      <LandingFooter />
    </div>
  );
}
