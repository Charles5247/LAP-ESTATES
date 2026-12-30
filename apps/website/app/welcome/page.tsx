import type { Metadata } from "next";
import { CtaBand } from "@/components/sections/CtaBand";
import { VideoHero } from "@/components/sections/VideoHero";

export const metadata: Metadata = {
  title: "Welcome",
  description:
    "Lucky Aigbe & Partners leases warehouses, values property and sells homes and land across Lagos, backed by certified estate surveyors.",
  alternates: { canonical: "/welcome" },
  openGraph: {
    title: "Welcome to Lucky Aigbe & Partners",
    description: "Property decisions built on trusted value.",
    url: "/welcome",
  },
};

export default function WelcomePage() {
  return (
    <>
      <VideoHero />
      {/* <CtaBand
        title="Ready to make your next property move?"
        description="Browse current listings, or tell us what you need and a surveyor will respond within one business day."
        primaryHref="/properties"
        primaryLabel="Browse properties"
        secondaryHref="/services"
        secondaryLabel="Our services"
      /> */}
    </>
  );
}
