import type { Metadata } from "next";
import { Suspense } from "react";
import { createPropertyAsAdmin } from "@/app/actions/admin-properties";
import { PropertyForm } from "@lap/ui";
import { requireRole } from "@lap/server";

export const metadata: Metadata = {
  title: "Add property",
  robots: { index: false, follow: false },
};

export default function AdminNewPropertyPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" aria-busy="true" />}>
      <AdminNewPropertyContent />
    </Suspense>
  );
}

async function AdminNewPropertyContent() {
  await requireRole("ADMIN");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-[20px] font-bold text-ink">Add a property</h2>
        <p className="mt-1 text-[14px] text-body">
          Listings you add are approved automatically. They appear on the website only once they are published.
        </p>
      </div>
      <PropertyForm action={createPropertyAsAdmin} mode="admin" submitLabel="Create property" showPublishNow />
    </div>
  );
}
