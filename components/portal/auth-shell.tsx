import type { ReactNode } from "react";
import { SiteHeader } from "./site-header";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative flex min-h-64 flex-col justify-end overflow-hidden p-7 text-white sm:min-h-80 lg:min-h-[min(820px,calc(100dvh-8rem))] lg:p-10">
            <div
              role="img"
              aria-label="A teacher leading a learning session in a Nigerian classroom"
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  'linear-gradient(180deg, rgb(16 32 25 / 10%) 5%, rgb(16 32 25 / 88%) 100%), url("https://images.pexels.com/photos/39909710/pexels-photo-39909710.jpeg?auto=compress&cs=tinysrgb&w=1400")',
              }}
            />
            <div className="relative z-10 max-w-sm space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] text-white/80 uppercase">
                RCCG Training Portal
              </p>
              <p className="font-serif text-3xl leading-tight sm:text-4xl">
                Grow in faith. Learn together. Serve with purpose.
              </p>
              <a
                href="https://www.pexels.com/photo/interactive-teaching-session-in-a-nigerian-classroom-39909710/"
                target="_blank"
                rel="noreferrer"
                className="inline-block text-xs text-white/75 underline underline-offset-4 hover:text-white"
              >
                Nigerian classroom photo by QS.Pexel on Pexels
              </a>
            </div>
          </aside>
          <section className="flex items-start justify-center px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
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
