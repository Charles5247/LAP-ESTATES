import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { StatusBadge } from "@lap/ui";
import { requireRole } from "@lap/server";
import { db } from "@lap/db";
import { describeStatus } from "@lap/core";

export const metadata: Metadata = {
  title: "Admin overview",
  robots: { index: false, follow: false },
};

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" aria-busy="true" />}>
      <AdminOverviewContent />
    </Suspense>
  );
}

async function AdminOverviewContent() {
  await requireRole("ADMIN");

  const [pending, changes, live, total, queue] = await Promise.all([
    db.property.count({ where: { approvalStatus: "PENDING" } }),
    db.property.count({ where: { approvalStatus: "CHANGES_REQUESTED" } }),
    db.property.count({ where: { approvalStatus: "APPROVED", publication: "PUBLISHED" } }),
    db.property.count(),
    db.property.findMany({
      where: { approvalStatus: { in: ["PENDING", "CHANGES_REQUESTED"] } },
      include: { owner: { select: { name: true } } },
      orderBy: { updatedAt: "asc" },
      take: 20,
    }),
  ]);

  const stats = [
    { label: "Awaiting review", value: pending },
    { label: "Changes requested", value: changes },
    { label: "Live on the website", value: live },
    { label: "All properties", value: total },
  ];

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-white p-5">
            <dt className="text-[12px] font-bold text-body">{stat.label}</dt>
            <dd className="mt-2 text-[28px] font-extrabold text-ink">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="queue-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="queue-heading" className="text-[18px] font-bold text-ink">Review queue</h2>
          <Link href="/admin/properties?status=pending" className="text-[13px] font-bold text-navy hover:underline">
            View all pending
          </Link>
        </div>

        {/* {queue.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-[14px] text-body">
            Nothing is waiting for review.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {queue.map((property) => (
              <li key={property.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={describeStatus(property.approvalStatus, property.publication)} />
                    <span className="text-[12px] text-body">Submitted by {property.owner.name}</span>
                  </div>
                  <p className="mt-2 truncate text-[15px] font-bold text-ink">{property.title}</p>
                </div>
                <Link href={`/admin/properties/${property.id}`} className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-navy px-4 text-[13px] font-bold text-white hover:bg-ink">
                  Review
                </Link>
              </li>
            ))}
          </ul>
        )} */}
      </section>
    </div>
  );
}
