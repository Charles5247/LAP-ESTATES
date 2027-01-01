import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { team } from "../../data/site";

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

export function Team() {
  return (
    <section
      id="management"
      aria-labelledby="team-heading"
      className="scroll-mt-20 py-16 sm:py-20 lg:py-24"
    >
      <Container>
        <SectionHeading
          eyebrow="Management"
          align="center"
          title={<span id="team-heading">The people behind LAP</span>}
          description="Experienced, certified and accountable leaders guiding every engagement."
        />

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <li
              key={member.name}
              className="group relative flex min-w-0 flex-row items-center gap-6 overflow-hidden rounded-2xl border border-line bg-white p-6 lg:flex-col"
            >
              <span
                aria-hidden="true"
                className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-yellow bg-linear-to-br from-[#8B6A44] to-[#D6CBB8] text-[18px] font-bold text-white"
              >
                {member.image ? (
                  <Image
                    src={member.image.src}
                    alt=""
                    width={80}
                    height={80}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  member.initials
                )}
              </span>

              <span className="flex min-w-0 flex-col gap-1 lg:text-center">
                <h3 className="text-[15px] font-bold text-ink lg:mt-4">{member.name}</h3>
                <p className="text-[12px] font-bold text-green lg:mt-1">{member.role}</p>
                <p className="text-[12px] leading-relaxed text-body lg:mt-2">{member.bio}</p>
              </span>

              {member.linkedin && (
                <div
                  className="invisible absolute inset-0 flex items-center justify-center rounded-2xl bg-linear-to-t from-line/50 from-5% to-transparent to-30% opacity-0 transition-opacity duration-300 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
                >
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn`}
                    className="absolute bottom-3 right-3 border-2 border-line rounded-md text-charcoal/70 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white overflow-hidden"
                  >
                    <LinkedInIcon className="size-6" />
                  </a>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}