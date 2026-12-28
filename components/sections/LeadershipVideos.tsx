import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { leadershipVideos } from "@/data/videos";

/*
 * Landscape videos for the About page. preload="none" keeps the large files
 * from downloading until a visitor presses play.
 */
export function LeadershipVideos() {
  return (
    <section aria-labelledby="leadership-video-heading" className="bg-soft py-16 sm:py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Leadership"
          title={<span id="leadership-video-heading">Hear from our partners</span>}
          description="Two short introductions from the people who lead the firm."
        />

        <ul className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {leadershipVideos.map((person) => (
            <li key={person.src} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
              <video
                className="aspect-video w-full bg-ink object-cover"
                controls
                playsInline
                preload="none"
                poster={person.poster}
                aria-label={`${person.name}, ${person.role}`}
              >
                <source src={person.src} type="video/mp4" />
                Your browser cannot play this video.{" "}
                <a href={person.src} className="underline">
                  Download the video
                </a>
                .
              </video>
              <div className="p-5 sm:p-6">
                <h3 className="text-[16px] font-bold text-ink">{person.name}</h3>
                <p className="mt-1 text-[12px] font-bold text-green">{person.role}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-body">{person.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
