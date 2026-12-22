import Image from "next/image";
import Link from "next/link";
import { signOutAction } from "@/app/auth/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROLE_HOME } from "@/lib/portal/constants";
import { getCurrentProfile } from "@/lib/portal/session";
import { NavigationEffects } from "@/components/portal/landing/navigation-effects";

const navigation = [
  { href: "#department-heading", label: "Our purpose" },
  { href: "#programmes", label: "Programmes" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#teachers", label: "Teach with us" },
];

export async function SiteHeader() {
  const profile = await getCurrentProfile();
  const primaryHref = profile ? ROLE_HOME[profile.role] : "/auth/sign-up";
  const primaryLabel = profile ? "Dashboard" : "Get Started";

  return (
    <>
      <NavigationEffects />
      <header className="site-header">
        <div className="site-header-inner">
          <Link
            href="/"
            className="header-brand"
            aria-label="Redeemer’s University Chapel of Power Training Department home"
          >
            <span className="brand-logo-frame">
              <Image
                src="/images/redeemers-chapel-training-seal.jpg"
                alt=""
                width={42}
                height={42}
                priority
              />
            </span>
            <span className="brand-wordmark">
              <strong>Redeemer’s University</strong>
              <small>Chapel of Power · Training Department</small>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="desktop-navigation">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            {profile ? (
              <>
                <Link
                  href={primaryHref}
                  className={buttonVariants({ size: "sm" })}
                >
                  Dashboard
                </Link>
                <form action={signOutAction}>
                  <Button
                    type="submit"
                    variant="ghost"
                    size="sm"
                    className="header-signout"
                  >
                    Sign out
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="header-signin">
                  Sign in
                </Link>
                <Link
                  href={primaryHref}
                  className={buttonVariants({ size: "sm" })}
                >
                  {primaryLabel}
                  <span aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </div>

          <details className="mobile-navigation">
            <summary aria-label="Toggle navigation menu">
              <span />
              <span />
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="mobile-navigation-panel"
            >
              {navigation.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
              <div className="mobile-navigation-account">
                {profile ? (
                  <>
                    <Link href={primaryHref}>Dashboard</Link>
                    <form action={signOutAction}>
                      <Button type="submit" variant="outline" size="sm">
                        Sign out
                      </Button>
                    </form>
                  </>
                ) : (
                  <>
                    <Link href="/auth/login">Sign in</Link>
                    <Link
                      href="/auth/sign-up"
                      className={buttonVariants({ size: "sm" })}
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}
