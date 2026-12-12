import Image from "next/image"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { SplitText } from "@/components/portal/landing/split-text"

export function Welcome() {
  return (
    <section id="department-heading" aria-labelledby="welcome-heading" className="welcome-section scroll-mt-24">
      <div className="welcome-layout">
        <figure className="welcome-photo">
          <Image src="/images/nigerian-classroom.jpg" alt="Students learning together in a classroom" fill sizes="(min-width: 900px) 48vw, 100vw" />
          <figcaption>Chapel of Power · Training Department</figcaption>
        </figure>
        <div className="welcome-copy">
          <p className="eyebrow"><span className="eyebrow-mark" />A word from the department</p>
          <h2 id="welcome-heading" className="section-heading"><SplitText text="A place to learn, belong and grow." animateOnView /></h2>
          <p className="welcome-lede">The Training Department creates a clear, welcoming path for students to explore Scripture, understand the life of the church and prepare to serve with purpose.</p>
          <p className="welcome-body">We invite you to take the next step at your own pace, with patient teachers and a community ready to learn alongside you.</p>
          <div className="welcome-signature">
            <div className="welcome-portrait" aria-hidden="true">{/* TODO: real Head of Department portrait */}<span>HOD</span></div>
            <div><strong>{/* TODO: real Head of Department name */}Head of Department</strong><small>{/* TODO: real title */}Training Department</small></div>
          </div>
          <Link href="#programmes" className="text-link">Explore the journey <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
      </div>
      <div className="impact-placeholder" aria-label="Impact numbers awaiting verified data">
        <div><strong>{/* TODO: real number */}—</strong><span>students trained</span></div>
        <div><strong>{/* TODO: real number */}—</strong><span>active teachers</span></div>
        <div><strong>{/* TODO: real number */}—</strong><span>classes this semester</span></div>
        <div><strong>{/* TODO: real number */}—</strong><span>baptisms last year</span></div>
      </div>
    </section>
  )
}
