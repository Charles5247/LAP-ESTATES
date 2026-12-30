import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetailView } from "@lap/ui";
import { StatusBadge } from "@lap/ui";
import { Container } from "@lap/ui";
import { requireRole } from "@lap/server";
import { getPropertyRow, toPublicProperty } from "@lap/server";
import { describeStatus, isPubliclyVisible } from "@lap/core";

export const metadata: Metadata = {
  title: "Preview property",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export const instant = false;

export default AdminPreviewContent

async function AdminPreviewContent({ params }: PageProps) {
  await requireRole("ADMIN");
  const { id } = await params;

  const row = await getPropertyRow(id);
  if (!row) notFound();

  const status = describeStatus(row.approvalStatus, row.publication);
  const visible = isPubliclyVisible(row.approvalStatus, row.publication);

  return (
    <>
      <Container className="pt-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-navy/20 bg-navy/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[13px] font-bold text-navy">Preview mode</p>
            <p className="mt-1 text-[13px] text-body">
              {visible
                ? "This listing is live. Visitors can see this page."
                : "Only admins can see this page until the listing is approved and published."}
            </p>
          </div>
          <StatusBadge status={status} />
        </div>
      </Container>

      <PropertyDetailView
        property={toPublicProperty(row)}
        crumbs={[
          { label: "Admin", href: "/admin" },
          { label: "All properties", href: "/admin/properties" },
          { label: "Preview" },
        ]}
        showEnquiry={false}
      />
    </>
  );
}
