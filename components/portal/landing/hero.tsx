import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { buttonVariants } from '@/components/ui/button'

function delay(milliseconds: number): CSSProperties {
  return { '--delay': `${milliseconds}ms` } as CSSProperties
}

type HeroProps = {
  programmeNames: string[]
}

export function Hero({ programmeNames }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[88svh] overflow-hidden bg-deep text-deep-foreground"
    >
      <Image
        src="/images/training-hero.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover opacity-45"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-deep via-deep/75 to-deep/20" />

      <div className="mx-auto flex w-full max-w-6xl flex-col justify-end gap-10 px-4 pt-32 pb-16 md:pb-24">
        <p
          className="intro-rise flex items-center gap-3 text-sm font-medium tracking-[0.2em] text-brass uppercase"
          style={delay(0)}
        >
          <span aria-hidden="true" className="h-px w-10 bg-brass" />
          Training Portal
        </p>

        <div className="space-y-6">
          <h1
            id="hero-heading"
            className="intro-rise max-w-4xl text-5xl leading-[1.02] font-semibold sm:text-6xl lg:text-7xl"
            style={delay(90)}
          >
            Every believer has a place to grow.
          </h1>
          <p className="intro-rise max-w-xl text-lg text-pretty text-deep-foreground/80" style={delay(180)}>
            Choose the programme that fits where you are in your walk of faith. We place you in a class with a teacher,
            a venue and a time, and keep your attendance in one place.
          </p>
        </div>

        <div className="intro-rise flex flex-wrap gap-3" style={delay(270)}>
          <Link href="/auth/sign-up" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
            Start your registration
          </Link>
          <Link
            href="#programmes"
            className={`${buttonVariants({ variant: 'ghost', size: 'lg' })} border border-deep-foreground/25 text-deep-foreground hover:bg-deep-foreground/10 hover:text-deep-foreground`}
          >
            Explore the programmes
          </Link>
        </div>

        <ul
          aria-label="Programmes"
          className="intro-rise flex flex-wrap gap-x-8 gap-y-2 border-t border-deep-foreground/15 pt-6 text-sm text-deep-foreground/70"
          style={delay(360)}
        >
          {programmeNames.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
