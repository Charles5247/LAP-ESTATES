import { Container } from "@/components/ui/Container";
import { cn } from "@/data/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  children?: React.ReactNode;
  tone?: "navy" | "soft";
  backgroundImage?: string;
}

/** Shared hero for inner pages, matching the navy home hero. */
export function PageHero({ eyebrow, title, description, children, tone = "navy", backgroundImage }: PageHeroProps) {
  const isNavy = tone === "navy";

  return (
    <section
      aria-labelledby="page-heading"
      className={cn(
        "relative isolate overflow-hidden py-16 sm:py-20 lg:py-24",
        isNavy || backgroundImage ? "bg-navy text-white" : "border-b border-line bg-soft text-ink",
      )}
    >
      {backgroundImage && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${backgroundImage}")` }}
          />
          <div aria-hidden="true" className="absolute inset-0 z-10 bg-linear-to-r from-navy/90 via-navy/75 to-navy/40" />
        </>
      )}
      <Container className="relative z-20 flex max-w-[900px] flex-col gap-5 lg:mx-0 lg:max-w-none lg:px-10">
        <p
          className={cn(
            "text-[11px] font-bold uppercase tracking-[0.12em]",
            isNavy ? "text-yellow" : "text-green",
          )}
        >
          {eyebrow}
        </p>
        <h1
          id="page-heading"
          className="max-w-2xl text-[32px] font-extrabold leading-[1.1] tracking-tight sm:text-[44px] lg:text-[52px]"
        >
          {title}
        </h1>
        <p
          className={cn(
            "max-w-xl text-[15px] leading-relaxed",
            isNavy ? "text-on-navy" : "text-body",
          )}
        >
          {description}
        </p>
        {children && <div className="mt-2 flex flex-col gap-3 sm:flex-row">{children}</div>}
      </Container>
      {backgroundImage && (
        <p className="absolute bottom-3 right-4 z-20 rounded bg-ink/65 px-2 py-1 text-[10px] font-medium text-white sm:right-8">
          Representative imagery
        </p>
      )}
    </section>
  );
}
