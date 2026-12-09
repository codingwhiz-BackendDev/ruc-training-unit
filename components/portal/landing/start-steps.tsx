import type { CSSProperties } from "react";
import { START_STEPS } from "@/lib/portal/landing-content";

export function StartSteps() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="start-heading"
      className="steps-section scroll-mt-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 md:py-28">
        <div className="section-intro reveal-copy">
          <div className="max-w-2xl space-y-5">
            <p className="eyebrow">
              <span className="eyebrow-mark" />
              Simple from the start
            </p>
            <h2 id="start-heading" className="section-heading">
              From sign-up to your first Sunday.
            </h2>
            <p className="max-w-xl text-lg leading-8 text-muted-foreground">
              We take care of the details, so you can focus on learning and
              growing.
            </p>
          </div>
          <span className="section-index" aria-hidden="true">
            A clear path <span />
          </span>
        </div>

        <ol className="steps-list">
          {START_STEPS.map((step, index) => (
            <li
              key={step.title}
              className="step-item reveal-copy"
              style={{ "--step-index": index } as CSSProperties}
            >
              <span className="step-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-2xl font-semibold">{step.title}</h3>
              <p className="leading-7 text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
