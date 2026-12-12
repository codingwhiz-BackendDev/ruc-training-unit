"use client";

import type { PointerEvent } from "react";
import { SplitText } from "@/components/portal/landing/split-text";

const testimonials = [
  { quote: "[TODO: add an approved student quote]", name: "[TODO: first name]", detail: "[TODO: department · level]" },
  { quote: "[TODO: add an approved student quote]", name: "[TODO: first name]", detail: "[TODO: department · level]" },
  { quote: "[TODO: add an approved student quote]", name: "[TODO: first name]", detail: "[TODO: department · level]" },
];

function trackSpotlight(event: PointerEvent<HTMLElement>) {
  const { currentTarget, clientX, clientY } = event;
  const rect = currentTarget.getBoundingClientRect();
  currentTarget.style.setProperty("--spot-x", `${clientX - rect.left}px`);
  currentTarget.style.setProperty("--spot-y", `${clientY - rect.top}px`);
}

export function Testimonials() {
  return (
    <section aria-labelledby="testimonials-heading" className="testimonials-section">
      <div className="testimonials-heading">
        <p className="eyebrow">
          <span className="eyebrow-mark" />
          In their words
        </p>
        <h2 id="testimonials-heading" className="section-heading">
          <SplitText text="A learning journey is better shared." animateOnView />
        </h2>
      </div>
      <div className="testimonials-grid">
        {testimonials.map((item, index) => (
          <figure
            key={index}
            className="testimonial motion-spotlight"
            onPointerMove={trackSpotlight}
          >
            <blockquote>“{item.quote}”</blockquote>
            <figcaption>
              <strong>{item.name}</strong>
              <span>{item.detail}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
