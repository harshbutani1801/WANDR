import { categories } from "./content";
export default function sitemap() {
  return [
    "",
    "about",
    "how-it-works",
    "experiences",
    "plan-my-trip",
    "travel-buddy",
    "stories",
    "testimonials",
    "faq",
    "contact",
    ...Object.keys(categories).map((k) => "experiences/" + k),
  ].map((path) => ({
    url:
      (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000") +
      "/" +
      path,
  }));
}
