import { ArrowDown } from "lucide-react";
import { Photo } from "./photo";
import {
  Chapter,
  CTA,
  Gallery,
  Timeline,
  Envelope,
  Tribe,
  Journal,
  Answers,
} from "./content";
export default function Home() {
  return (
    <main className="home">
      <section className="hero">
        <picture className="landscape">
          <source
            media="(max-aspect-ratio: 4/5)"
            srcSet="/frames/portrait.webp"
          />
          <Photo scene="hero" sizes="100vw" />
        </picture>
        <div className="shell">
          <Chapter n="01">The unknown · Mystery travel</Chapter>
          <h1>
            GO SOMEWHERE<span>.</span>
            <br />
            KNOW NOTHING<span>.</span>
          </h1>
          <p>
            Your dates. Your budget. Your vibe.
            <br />
            Everything else is a mystery.
          </p>
          <div className="actions">
            <CTA />
            <a href="#route">
              Discover how it works <ArrowDown size={16} />
            </a>
          </div>
        </div>
        <div className="base">
          <a href="#intro">
            <ArrowDown size={17} /> Scroll to explore
          </a>
          <svg viewBox="0 0 210 42" aria-hidden="true">
            <circle cx="5" cy="30" r="4" />
            <path
              d="M5 30 Q40 0 82 22 T140 18 C155 -4 120 0 138 22 Q150 38 201 13"
              stroke="currentColor"
              strokeDasharray="4 4"
              fill="none"
            />
            <circle cx="201" cy="13" r="5" />
          </svg>
          <span>The art of getting lost</span>
        </div>
      </section>
      <section className="shell split intro" id="intro">
        <figure>
          <Photo scene="train" />
          <figcaption>
            Field note 01 / A window seat, somewhere in India
          </figcaption>
        </figure>
        <div>
          <Chapter n="02">A different way to travel</Chapter>
          <h2>The best memories aren’t always planned.</h2>
          <p>
            Tell us what you love, how much you want to spend and where you’ve
            already been. We’ll find somewhere new and plan the details. You get
            to say yes before you pay, and choose when the secret comes out.
          </p>
        </div>
      </section>
      <section className="dark">
        <div className="shell spread">
          <Chapter n="03">The experience</Chapter>
          <h2>
            Find your vibe<span>.</span>
          </h2>
          <p>Pick the feeling. We’ll start your travel passport.</p>
          <Gallery />
        </div>
      </section>
      <Timeline />
      <Envelope />
      <Tribe />
      <section className="shell spread">
        <Chapter n="07">Field notes</Chapter>
        <h2>The WANDR. Journal</h2>
        <Journal />
      </section>
      <section className="launch">
        <div className="shell">
          <Chapter n="08">Real stories</Chapter>
          <p>
            We’re saving this space for travellers returning from their first
            WANDR. trips.
          </p>
        </div>
      </section>
      <section className="shell split">
        <div>
          <Chapter n="09">FAQ</Chapter>
          <h2>Questions before you go.</h2>
        </div>
        <Answers />
      </section>
      <section className="final">
        <div className="shell spread">
          <Chapter n="10">Your adventure starts here</Chapter>
          <h2>
            READY TO
            <br />
            GET LOST?
          </h2>
          <p>Somewhere is waiting for you.</p>
          <CTA>Let’s WANDR.</CTA>
        </div>
      </section>
    </main>
  );
}
