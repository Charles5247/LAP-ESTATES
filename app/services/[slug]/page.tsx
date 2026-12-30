import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { CtaBand } from "@/components/sections/CtaBand";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { ServiceDetail } from "@/components/sections/ServiceDetail";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { processSteps, services } from "@/data/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((item) => item.id === slug);
  if (!service) return { title: "Service not found" };

  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/${service.id}` },
    openGraph: { title: `${service.title} | LAP Estates`, description: service.description },
  };
}

export default function ServicePage({ params }: PageProps) {
  return (
    <>
      <div className="bg-soft py-5">
        <Container>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-[13px] text-body">
              <li><Link href="/" className="hover:text-navy hover:underline">Home</Link></li>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
              <li><Link href="/services" className="hover:text-navy hover:underline">Services</Link></li>
            </ol>
          </nav>
        </Container>
      </div>
      <Suspense fallback={<ServicePageFallback />}>
        <ServicePageContent params={params} />
      </Suspense>
    </>
  );
}

async function ServicePageContent({ params }: PageProps) {
  const { slug } = await params;
  const service = services.find((item) => item.id === slug);
  if (!service) notFound();

  return (
    <>
      <PageHero
        eyebrow="LAP Estates services"
        title={<>{service.title} for confident property decisions.</>}
        description={service.description}
        backgroundImage={
          service.id === "warehouse-leasing"
            ? "/images/real-estate/warehouse.jpg"
            : service.id === "property-valuation"
              ? "/images/real-estate/office.jpg"
              : "/images/real-estate/home.jpg"
        }
      />
      <ServiceDetail service={service} />
      <ProcessSteps
        steps={processSteps}
        eyebrow="How we work"
        title="A clear process from first call to handover"
        description="We agree the brief, inspect the property and explain the next steps before work begins."
      />
      <CtaBand
        title={`Talk to us about ${service.title.toLowerCase()}.`}
        description="Share your requirements and our team will help you identify a practical next step."
        primaryHref={`/contact?interest=${encodeURIComponent(service.title)}`}
        primaryLabel="Make an enquiry"
        secondaryHref="/services"
        secondaryLabel="View all services"
      />
    </>
  );
}

function ServicePageFallback() {
  return (
    <section aria-busy="true" className="animate-pulse">
      <div className="h-64 bg-navy sm:h-72" />
      <Container className="grid gap-8 py-16 lg:grid-cols-2">
        <div className="h-72 rounded-3xl bg-soft" />
        <div className="flex flex-col gap-4">
          <div className="h-8 w-3/4 rounded bg-soft" />
          <div className="h-24 rounded bg-soft" />
          <div className="h-12 w-1/2 rounded bg-soft" />
        </div>
      </Container>
    </section>
  );
}
