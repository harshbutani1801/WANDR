import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/montserrat/index.css";
import "./style.css";
import Menu from "./menu";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default: "WANDR. | Mystery travel from Ahmedabad",
    template: "%s | WANDR.",
  },
  description:
    "You choose the vibe. We choose the destination. Plan a personalised mystery trip from India.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  const phone = process.env.WHATSAPP_CONTACT || "";
  const social = process.env.WANDR_INSTAGRAM || "";
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">
          Skip navigation
        </a>
        <header className="mast">
          <Link className="logo" href="/">
            WANDR<span>.</span>
          </Link>
          <Menu />
        </header>
        <div id="content" tabIndex={-1}>
          {children}
        </div>
        <footer>
          <div className="shell">
            <div className="footlinks">
              <div>
                <small>From Ahmedabad, India</small>
                <p>
                  You choose the vibe.
                  <br />
                  We choose the destination.
                </p>
              </div>
              <nav aria-label="Explore">
                <Link href="/about">Our story</Link>
                <Link href="/stories">Journal</Link>
                <Link href="/testimonials">Real stories</Link>
                <Link href="/experiences">Experiences</Link>
              </nav>
              <nav aria-label="Support">
                <Link href="/contact">Contact & support</Link>
                <Link href="/faq">FAQs</Link>
                <Link href="/dashboard">My trips</Link>
                <Link href="/login">Sign in</Link>
                {/^\d{8,15}$/.test(phone) && (
                  <a href={"https://wa.me/" + phone}>WhatsApp ↗</a>
                )}
                {/^\w[\w.]{0,29}$/.test(social) && (
                  <a href={"https://www.instagram.com/" + social}>
                    Instagram ↗
                  </a>
                )}
              </nav>
              <nav aria-label="Policies">
                {[
                  "privacy-policy",
                  "terms-and-conditions",
                  "cancellation-policy",
                  "refund-policy",
                ].map((k) => (
                  <Link key={k} href={"/" + k}>
                    {k.replaceAll("-", " ")}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="word" aria-hidden="true">
              WANDR<span>.</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
