import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { buttonVariants } from '@/components/ui/button'

function delay(milliseconds: number): CSSProperties {
  return { '--delay': `${milliseconds}ms` } as CSSProperties
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-14 pb-20 md:grid-cols-2 md:pt-24"
    >
      <div className="space-y-6">
        <p
          className="intro-rise flex items-center gap-3 text-sm font-medium tracking-[0.18em] text-muted-foreground uppercase"
          style={delay(0)}
        >
          <span aria-hidden="true" className="h-px w-10 bg-accent" />
          Training Portal
        </p>
        <h1 id="hero-heading" className="intro-rise text-5xl leading-[1.05] font-semibold md:text-6xl" style={delay(90)}>
          Every step of the journey has a place for you.
        </h1>
        <p className="intro-rise max-w-xl text-lg text-pretty text-muted-foreground" style={delay(180)}>
          Choose the programme that fits where you are in your walk of faith. We place you in a class with a teacher,
          a venue and a time, and keep your attendance in one place.
        </p>
        <div className="intro-rise flex flex-wrap gap-3" style={delay(270)}>
          <Link href="/auth/sign-up" className={buttonVariants({ size: 'lg' })}>
            Start your registration
          </Link>
          <Link href="#programmes" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Explore the programmes
          </Link>
        </div>
      </div>
      <div className="intro-rise relative aspect-[4/5] overflow-hidden rounded-xl bg-muted md:aspect-[5/6]" style={delay(200)}>
        <Image
          src="/images/training-hero.png"
          alt="A sunlit training room with rows of wooden chairs and an open Bible resting on a table"
          fill
          priority
          sizes="(min-width: 768px) 45vw, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  )
}
