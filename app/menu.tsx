"use client";
import { Menu as Bars, X, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
export default function Menu() {
  const [open, set] = useState(false);
  return (
    <>
      <button
        className="toggle"
        aria-label="Navigation"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Bars />}
      </button>
      <nav
        className={open ? "open" : ""}
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
      >
        {Object.entries({
          "how-it-works": "How it works",
          experiences: "Experiences",
          "travel-buddy": "Travel buddy",
          faq: "FAQ",
          login: "Sign in",
          "plan-my-trip": "Plan my trip",
        }).map(([key, label]) => (
          <Link
            onClick={() => set(false)}
            key={key}
            href={"/" + key}
            className={key === "plan-my-trip" ? "pill" : ""}
          >
            {label}
            {key === "plan-my-trip" && <ArrowUpRight size={18} />}
          </Link>
        ))}
      </nav>
    </>
  );
}
