import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NoticeBanner } from "@/components/admin/NoticeBanner";
import { StatusBadge } from "@lap/ui";
import { requireRole } from "@lap/server";
import { db } from "@lap/db";
import { describeStatus } from "@lap/core";
import { formatNaira } from "@lap/core";

export const metadata: Metadata = {
  title: "Manage properties",
  robots: { index: false, follow: false },
};

type Filter = "all" | "pending" | "changes" | "rejected" | "approved" | "published";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "changes", label: "Changes requested" },
  { value: "rejected", label: "Rejected" },
  { value: "approved", label: "Approved, not live" },
  { value: "published", label: "Published" },
];

function whereFor(filter: Filter) {
  switch (filter) {
    case "pending":
      return { approvalStatus: "PENDING" };
    case "changes":
      return { approvalStatus: "CHANGES_REQUESTED" };
    case "rejected":
      return { approvalStatus: "REJECTED" };
    case "approved":
      return { approvalStatus: "APPROVED", publication: "UNPUBLISHED" };
    case "published":
      return { approvalStatus: "APPROVED", publication: "PUBLISHED" };
    default:
      return {};
  }
}

interface PageProps {
  searchParams: Promise<{ status?: string; notice?: string }>;
}

export default function AdminPropertiesPage(props: PageProps) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" aria-busy="true" />}>
      <AdminPropertiesContent {...props} />
    </Suspense>
  );
}

async function AdminPropertiesContent({ searchParams }: PageProps) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const active: Filter = filters.some((item) => item.value === params.status) ? (params.status as Filter) : "all";

  const rows = await db.property.findMany({
    where: whereFor(active),
    include: { owner: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <NoticeBanner notice={params.notice} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <Link
              key={item.value}
              href={item.value === "all" ? "/admin/properties" : `/admin/properties?status=${item.value}`}
              aria-current={active === item.value ? "page" : undefined}
              className={
                active === item.value
                  ? "inline-flex h-9 items-center rounded-lg bg-navy px-3.5 text-[12px] font-bold text-white"
                  : "inline-flex h-9 items-center rounded-lg border border-line bg-white px-3.5 text-[12px] font-bold text-ink hover:border-navy"
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/admin/properties/new" className="inline-flex h-10 items-center justify-center rounded-lg bg-yellow px-4 text-[13px] font-bold text-ink hover:bg-[#f5b800]">
          Add property
        </Link>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-[14px] text-body">
          No properties match this filter.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((property) => (
            <li key={property.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={describeStatus(property.approvalStatus, property.publication)} />
                  {property.featured && <span className="rounded-md bg-yellow px-2 py-0.5 text-[11px] font-bold text-ink">Featured</span>}
                </div>
                <p className="mt-2 truncate text-[15px] font-bold text-ink">{property.title}</p>
                <p className="text-[12px] text-body">
                  {property.location} · {formatNaira(property.price)} · Owner: {property.owner.name}
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/properties/${property.id}`} className="inline-flex h-10 items-center justify-center rounded-lg border border-navy px-4 text-[13px] font-bold text-navy hover:bg-navy hover:text-white">
                  Manage
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
