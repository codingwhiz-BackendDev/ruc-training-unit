import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { ProgrammeStory } from "@/lib/portal/landing-content";
import type { Programme } from "@/lib/portal/types";

type ProgrammeCardProps = {
  programme: Programme;
  story: ProgrammeStory;
  reverse?: boolean;
};

export function ProgrammeCard({
  programme,
  story,
  reverse = false,
}: ProgrammeCardProps) {
  return (
    <article
      className={`programme-row reveal-copy ${reverse ? "programme-row-reverse" : ""}`}
    >
      <div className="programme-image-wrap">
        <Image
          src={story.image}
          alt={story.imageAlt}
          fill
          sizes="(min-width: 1024px) 48vw, 100vw"
          className="programme-image"
        />
        <div className="programme-image-overlay" />
        <span className="programme-image-tag">A learning pathway</span>
      </div>

      <div className="programme-copy">
        <p className="programme-audience">{story.audience}</p>
        <h3 className="programme-title">{programme.name}</h3>
        <p className="programme-description">{programme.description}</p>

        <div className="programme-learning">
          <h4>What you’ll explore</h4>
          <ul>
            {story.learns.map((item) => (
              <li key={item}>
                <span aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="programme-footer">
          <p>{story.rhythm}</p>
          <Link
            href={`/auth/sign-up?programme=${programme.id}`}
            className={buttonVariants({ size: "lg" })}
          >
            Join this class{" "}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
