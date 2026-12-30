import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { approveLandlord, rejectLandlordSignup, suspendLandlord } from "@/app/actions/admin-landlords";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { NoticeBanner } from "@/components/admin/NoticeBanner";
import { requireRole } from "@lap/server";
import { db } from "@lap/db";

export const metadata: Metadata = {
  title: "Manage landlords",
  robots: { index: false, follow: false },
};

const statusLabel: Record<string, string> = {
  PENDING_APPROVAL: "Awaiting approval",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
};

interface PageProps {
  searchParams: Promise<{ notice?: string; status?: string }>;
}

export default function AdminLandlordsPage(props: PageProps) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-white" aria-busy="true" />}>
      <AdminLandlordsContent {...props} />
    </Suspense>
  );
}

async function AdminLandlordsContent({ searchParams }: PageProps) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const onlyPending = params.status === "pending";

  const landlords = await db.user.findMany({
    where: { role: "LANDLORD", ...(onlyPending ? { accountStatus: "PENDING_APPROVAL" } : {}) },
    include: { _count: { select: { properties: true } } },
    orderBy: [{ accountStatus: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="flex flex-col gap-6">
      <NoticeBanner notice={params.notice} />

      <nav aria-label="Filter landlords" className="flex flex-wrap gap-2">
        <Link href="/admin/landlords" className={onlyPending ? "inline-flex h-9 items-center rounded-lg border border-line bg-white px-3.5 text-[12px] font-bold text-ink" : "inline-flex h-9 items-center rounded-lg bg-navy px-3.5 text-[12px] font-bold text-white"}>
          All landlords
        </Link>
        <Link href="/admin/landlords?status=pending" className={onlyPending ? "inline-flex h-9 items-center rounded-lg bg-navy px-3.5 text-[12px] font-bold text-white" : "inline-flex h-9 items-center rounded-lg border border-line bg-white px-3.5 text-[12px] font-bold text-ink"}>
          Awaiting approval
        </Link>
      </nav>

      {landlords.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-[14px] text-body">No landlord accounts here yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {landlords.map((landlord) => (
            <li key={landlord.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-ink">{landlord.name}</p>
                <p className="text-[13px] text-body">
                  {landlord.email}
                  {landlord.phone ? ` · ${landlord.phone}` : ""}
                </p>
                <p className="mt-1 text-[12px] text-body">
                  {statusLabel[landlord.accountStatus] ?? landlord.accountStatus} · {landlord._count.properties}{" "}
                  {landlord._count.properties === 1 ? "property" : "properties"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {landlord.accountStatus === "PENDING_APPROVAL" && (
                  <>
                    <form action={approveLandlord.bind(null, landlord.id)}>
                      <button type="submit" className="h-10 rounded-lg bg-green px-4 text-[13px] font-bold text-white hover:opacity-90">Approve account</button>
                    </form>
                    <form action={rejectLandlordSignup.bind(null, landlord.id)}>
                      <ConfirmSubmitButton message="Decline this landlord account? They will not be able to sign in." className="h-10 rounded-lg border border-red-300 px-4 text-[13px] font-bold text-red-700 hover:bg-red-50">
                        Decline
                      </ConfirmSubmitButton>
                    </form>
                  </>
                )}
                {landlord.accountStatus === "ACTIVE" && (
                  <form action={suspendLandlord.bind(null, landlord.id)}>
                    <ConfirmSubmitButton message="Suspend this account? Their sessions will end immediately." className="h-10 rounded-lg border border-red-300 px-4 text-[13px] font-bold text-red-700 hover:bg-red-50">
                      Suspend
                    </ConfirmSubmitButton>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
