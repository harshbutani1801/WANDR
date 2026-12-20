"use client";
import { ArrowUpRight, Menu as Bars, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
const routes = {
  "/experiences": "The Experience",
  "/how-it-works": "How It Works",
  "/travel-buddy": "Travel Buddy",
  "/about": "Our Story",
  "/stories": "Journal",
  "/dashboard": "My Trips",
};
export default function Menu() {
  const modal = useRef<HTMLDialogElement>(null);
  const links = (
    <>
      {Object.entries(routes).map(([href, label]) => (
        <Link key={href} href={href} onClick={() => modal.current?.close()}>
          {label}
        </Link>
      ))}
      <Link
        className="cta"
        href="/plan-my-trip"
        onClick={() => modal.current?.close()}
      >
        Plan my trip <ArrowUpRight size={17} />
      </Link>
    </>
  );
  return (
    <>
      <nav aria-label="Primary">{links}</nav>
      <button
        className="toggle"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => modal.current?.showModal()}
      >
        Menu <Bars />
      </button>
      <dialog ref={modal} aria-label="Site navigation">
        <button
          className="toggle"
          aria-label="Close menu"
          onClick={() => modal.current?.close()}
        >
          Close <X />
        </button>
        <nav>{links}</nav>
      </dialog>
    </>
  );
}
