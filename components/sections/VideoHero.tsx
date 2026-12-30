import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

/*
 * Full-width hero with a looping background video.
 *
 * - The video covers the section with object-cover, so it is never stretched.
 * - The poster image and the CSS background show when video cannot play
 *   (unsupported browser, data saver, or reduced-motion preference).
 * - preload="auto" starts loading before play. The loop is short, so the file is small.
 */
export function VideoHero() {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="relative isolate flex min-h-[calc(100dvh-4rem)] items-center overflow-hidden bg-navy text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: "url(/videos/hero-poster.jpg)" }}
      />

      <video
        className="absolute inset-0 -z-10 h-full w-full object-cover motion-reduce:hidden"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        // poster="/videos/hero-poster.jpg"
        aria-hidden="true"
        tabIndex={-1}
        src="/videos/hero-loop.mp4"      
      />
        {/* <source src="" type="video/mp4" /> */}

      {/* Overlay keeps the text readable over any part of the video. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-navy/90 via-navy/70 to-navy/40" />

      <Container className="py-24 sm:py-28 lg:py-32">
        <div className="max-w-2xl">
          <p className="inline-flex rounded-full bg-white/12 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-on-navy">
            Lucky Aigbe &amp; Partners · Estate surveyors &amp; valuers
          </p>

          <h1
            id="welcome-heading"
            className="mt-6 text-[40px] font-extrabold leading-[1.05] tracking-tight sm:text-[48px] lg:text-[56px]"
          >
            Property decisions built on <span className="text-yellow">trusted value.</span>
          </h1>

          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-on-navy">
            We lease warehouses, value property and sell homes and land across Lagos, backed by certified
            surveyors and local market knowledge.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/properties" size="lg" className="w-full sm:w-auto">
              Explore properties
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Button>
            <Button href="/contact?interest=Property+Valuation" variant="outline-light" size="lg" className="w-full sm:w-auto">
              Book a valuation
            </Button>
          </div>

          <ul className="mt-8 flex flex-col lg:flex-row flex-wrap gap-x-6 gap-y-2 text-[12px] text-on-navy">
            {["Certified professionals", "Bank-accepted reports", "Prime locations"].map((point) => (
              <li key={point} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-yellow" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
