import Link from "next/link";
import { ArrowRight, Building2, ChartNoAxesCombined, KeyRound } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const capabilities = [
  {
    icon: KeyRound,
    title: "Warehouse & commercial leasing",
    description:
      "We help logistics operators, manufacturers and growing businesses find space that fits the way they work. Our team considers location, access, loading, utilities and lease terms, then supports negotiations and handover.",
    outcome: "For occupiers, landlords and property investors",
    href: "/properties?type=Warehouse",
    action: "Explore available spaces",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Independent property valuation",
    description:
      "Make decisions with a clear view of value. We assess relevant market evidence and property characteristics to prepare valuation advice for lending, insurance, taxation, probate, investment and sale planning.",
    outcome: "For owners, lenders, businesses and investors",
    href: "/contact?interest=Property+Valuation",
    action: "Discuss a valuation",
  },
  {
    icon: Building2,
    title: "Property sales & acquisition support",
    description:
      "From residential and commercial property to land, we help owners position assets for sale and help buyers assess opportunities. Our survey-led approach brings pricing advice, property information and transaction support together.",
    outcome: "For property owners, buyers and developers",
    href: "/properties?listing=For+sale",
    action: "Browse properties for sale",
  },
];

export function ServicesShowcase() {
  return (
    <section aria-labelledby="capabilities-heading" className="bg-white py-16 sm:py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="How we can help"
          title={<span id="capabilities-heading">Property expertise for every next move</span>}
          description="Whether you are securing space for a business, assessing an asset or planning a property transaction, our team brings professional surveying and local market knowledge to the decision."
        />

        <ul className="mt-12 grid gap-5 lg:grid-cols-3">
          {capabilities.map(({ icon: Icon, title, description, outcome, href, action }) => (
            <li key={title} className="flex flex-col rounded-2xl border border-line bg-soft p-6 sm:p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-[18px] font-bold leading-snug text-ink">{title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-body">{description}</p>
              <p className="mt-5 text-[12px] font-bold text-green">{outcome}</p>
              <Link href={href} className="mt-6 inline-flex items-center gap-2 text-[13px] font-bold text-navy hover:underline">
                {action}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
