import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Container";
import { navItems, siteConfig } from "../../data/site";

const socialPlatforms = [
  { key: "instagram", label: "Instagram", mark: "ig" },
  { key: "facebook", label: "Facebook", mark: "f" },
  { key: "linkedin", label: "LinkedIn", mark: "in" },
  { key: "youtube", label: "YouTube", mark: "▶" },
] as const;

async function getYear() {
  'use cache'
  return new Date().getFullYear()
}

export async function Footer() {
  const year = await getYear();
  const configuredSocials = socialPlatforms.filter(({ key }) => siteConfig.socialLinks[key]);

  return (
    <footer className="border-t border-white/10 bg-dark-charcoal text-footer-text">
      <Container className="py-12 sm:py-14 lg:py-16">
        <div className="grid gap-10 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_1fr_1.2fr] lg:gap-12">
          <div className="max-w-sm">
            <Logo tone="dark" className="mb-5" />
            <p className="text-sm leading-6 text-white/65">
              Independent property advice, valuation and real estate services for owners, investors and businesses.
            </p>
            {configuredSocials.length > 0 && (
              <div className="mt-6 flex items-center gap-2.5" aria-label="Social media">
                {configuredSocials.map(({ key, label, mark }) => (
                  <a
                    key={key}
                    href={siteConfig.socialLinks[key]}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Visit LAP Estates on ${label} (opens in a new tab)`}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:border-yellow hover:bg-yellow hover:text-charcoal focus-visible:outline-white"
                  >
                    <span aria-hidden="true" className="text-sm font-bold leading-none">{mark}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-white">Explore</h2>
            <ul className="space-y-3">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white/65 transition hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-white">Contact</h2>
            <ul className="space-y-4 text-sm text-white/65">
              <li className="flex items-start gap-3">
                <MapPin aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-yellow" />
                <span className="leading-6">{siteConfig.address}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-yellow" />
                <span className="flex flex-col gap-1.5">
                  {siteConfig.phone.map((phone) => (
                    <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="transition hover:text-white">
                      {phone}
                    </a>
                  ))}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-yellow" />
                <a href={`mailto:${siteConfig.email}`} className="break-all transition hover:text-white">
                  {siteConfig.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
            <h2 className="text-base font-semibold text-white">Have a property brief?</h2>
            <p className="mt-2 text-sm leading-6 text-white/65">
              Talk with our team about valuation, leasing, sales or property management.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-yellow transition hover:text-white"
            >
              Speak with our team <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Lucky Aigbe &amp; Partners. All rights reserved.</p>
          <p>Estate Surveyors, Valuers &amp; Property Consultants</p>
        </div>
      </Container>
    </footer>
  );
}
