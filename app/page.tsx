import Image from "next/image";
import Link from "next/link";
import { Compass, Users, MailOpen } from "lucide-react";
import { Cards, CTA, Answers, steps } from "./content";
export default function Home() {
  return (
    <main>
      <section className="hero">
        <Image
          src="/ridge.png"
          alt="A hiker looking across a mountain valley at sunrise"
          fill
          sizes="100vw"
          priority
        />
        <div>
          <small>
            <Compass size={19} /> Mystery travel · India
          </small>
          <h1>
            What if you
            <br />
            didn&apos;t know
            <br />
            <em>where</em> you
            <br />
            were going?
          </h1>
          <p>
            You choose the vibe. We choose the destination.
            <br />A personalised trip with a secret until takeoff.
          </p>
          <div className="actions">
            <CTA />
            <Link href="/travel-buddy">
              <Users size={19} /> Find my travel tribe
            </Link>
          </div>
        </div>
      </section>
      <section className="wrap">
        <small>01 / The idea</small>
        <h2>
          Go somewhere.
          <br />
          Know nothing.
        </h2>
        <p>
          WANDR. plans mystery trips from Ahmedabad. You set the budget and
          boundaries. We research the route, stays and experiences.
        </p>
        <Answers items={steps} />
      </section>
      <section className="wrap dark">
        <small>02 / Experiences</small>
        <h2>What&apos;s your vibe?</h2>
        <Cards />
      </section>
      <section className="wrap">
        <h2>Why WANDR.?</h2>
        <p>
          Keep the surprise and stay in control of costs, exclusions and reveal
          timing.
        </p>
        <h3>Going solo?</h3>
        <Link href="/travel-buddy">Explore optional companion matching →</Link>
        <details>
          <summary>Preview a destination reveal</summary>
          <article>
            <MailOpen /> Sample envelope · You&apos;re going to Coorg!
            <p>
              Pack a light rain jacket for a morning among coffee plantations.
            </p>
          </article>
        </details>
        <h3>First departures</h3>
        <p>
          Traveller stories and verified reviews will appear here after our
          first trips.
        </p>
        <h2>Curious?</h2>
        <Answers />
        <CTA />
      </section>
    </main>
  );
}
