import Image from "next/image";
import type { ReactNode } from "react";
import { SiteHeader } from "./site-header";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="auth-page flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="auth-main flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="auth-card grid w-full max-w-6xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="auth-aside relative flex min-h-64 flex-col justify-end overflow-hidden p-7 text-deep-foreground sm:min-h-80 lg:min-h-[min(820px,calc(100dvh-8rem))] lg:p-10">
            <div
              role="img"
              aria-label="A teacher leading a learning session in a Nigerian classroom"
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: 'url("/images/bible-study-hero.jpg")' }}
            />
            <div
              aria-hidden="true"
              className="auth-aside-scrim absolute inset-0"
            />
            <div className="auth-aside-copy relative z-10 max-w-sm space-y-4">
              <span className="auth-crest">
                <Image
                  src="/images/redeemers-chapel-training-seal.jpg"
                  alt="Redeemer’s University Chapel of Power Training Department crest"
                  width={88}
                  height={88}
                  priority
                />
              </span>
              <p className="text-xs font-semibold tracking-[0.2em] text-deep-foreground/80 uppercase">
                Redeemer’s University
              </p>
              <p className="text-xs font-semibold tracking-[0.2em] text-deep-foreground/80 uppercase">
                Chapel of Power · Training Department
              </p>
              <p className="font-display text-3xl leading-tight sm:text-4xl">
                Rooted in the Word. Ready to serve.
              </p>
            </div>
          </aside>
          <section className="auth-form-panel flex items-start justify-center px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
            <div className="w-full max-w-xl space-y-6">
              <div className="space-y-2">
                <h1 className="text-3xl font-semibold">{title}</h1>
                <p className="text-pretty text-muted-foreground">
                  {description}
                </p>
              </div>
              {children}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
