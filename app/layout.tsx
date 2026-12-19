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
    "Tell us how you want to travel. Discover your destination just before departure.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="sr-only focus:not-sr-only" href="#content">
          Skip navigation
        </a>
        <header>
          <Link className="logo" href="/">
            WANDR<span>.</span>
          </Link>
          <Menu />
        </header>
        <div id="content">{children}</div>
        <footer>
          <strong>WANDR.</strong>
          <p>Go somewhere. Know nothing.</p>
          <nav>
            {[
              "about",
              "contact",
              "stories",
              "testimonials",
              "privacy-policy",
              "terms-and-conditions",
              "cancellation-policy",
              "refund-policy",
              "dashboard",
            ].map((k) => (
              <Link key={k} href={"/" + k}>
                {k.replaceAll("-", " ")}
              </Link>
            ))}
          </nav>
        </footer>
        {/^\d{8,15}$/.test(process.env.WHATSAPP_CONTACT || "") && (
          <a
            className="pill fixed right-4 bottom-4"
            href={"https://wa.me/" + process.env.WHATSAPP_CONTACT}
          >
            WhatsApp
          </a>
        )}
      </body>
    </html>
  );
}
