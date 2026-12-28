import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { brandVideos } from "@/data/videos";

/*
 * Server Component. Uses the native <video> element, so it needs no client JS.
 * preload="metadata" keeps mobile data use low until a visitor presses play.
 */
export function VideoShowcase() {
  return (
    <section aria-labelledby="videos-heading" className="bg-white py-16 sm:py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Watch"
          title={<span id="videos-heading">See Lucky Aigbe &amp; Partners in action</span>}
          description="Get to know our team and our office before you visit."
        />

        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:gap-8">
          {brandVideos.map((video) => (
            <li
              key={video.src}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg"
            >
              <div className="flex justify-center bg-ink p-4">
                <video
                  className="aspect-[9/16] h-[480px] max-w-full rounded-xl bg-black object-cover"
                  controls
                  playsInline
                  preload="metadata"
                  poster={video.poster}
                  aria-label={video.title}
                >
                  <source src={video.src} type="video/mp4" />
                  Your browser cannot play this video.{" "}
                  <a href={video.src} className="underline">
                    Download the video
                  </a>
                  .
                </video>
              </div>

              <div className="p-5 sm:p-6">
                <h3 className="text-[16px] font-bold text-ink">{video.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-body">{video.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
