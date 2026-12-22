import Image from "next/image";
import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="site-footer site-footer-refined">
      <div className="footer-grid">
        <div className="footer-brand-block">
          <Link href="/" className="footer-brand">
            <span className="brand-logo-frame footer-logo-frame">
              <Image
                src="/images/redeemers-chapel-training-seal.jpg"
                alt=""
                width={42}
                height={42}
              />
            </span>
            <span>
              <strong>Redeemer’s University</strong>
              <small>Chapel of Power · Training Department</small>
            </span>
          </Link>
          <p>Rooted in Scripture. Prepared for service.</p>
        </div>
        <div>
          <h2>Start here</h2>
          <nav aria-label="Footer navigation">
            <ul className="footer-list">
              <li>
                <Link href="#programmes">Explore programmes</Link>
              </li>
              <li>
                <Link href="#how-it-works">How it works</Link>
              </li>
              <li>
                <Link href="#teachers">Teach with us</Link>
              </li>
              <li>
                <Link href="/auth/login">Sign in</Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="footer-note-block">
          <h2>Chapel of Power</h2>
          <p>
            A focused learning path for students growing in Scripture, community
            and service.
          </p>
          <Link href="/auth/sign-up" className="footer-arrow-link">
            Begin your journey <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© Redeemer’s University Chapel of Power</span>
        <span>Training Department</span>
      </div>
    </footer>
  );
}
