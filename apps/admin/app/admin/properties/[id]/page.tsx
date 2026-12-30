import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deletePropertyAsAdmin, reviewProperty, setPublication, toggleFeatured, updatePropertyAsAdmin } from "@/app/actions/admin-properties";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { NoticeBanner } from "@/components/admin/NoticeBanner";
import { PropertyForm } from "@lap/ui";
import { ReviewHistory } from "@lap/ui";
import { StatusBadge } from "@lap/ui";
import { requireRole } from "@lap/server";
import { getPropertyRow, getReviewHistory } from "@lap/server";
import { describeStatus } from "@lap/core";
import { Button } from "@lap/ui";

export const metadata: Metadata = {
  title: "Manage property",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}

export const instant = false;

export default AdminPropertyContent

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted outline-none focus:border-navy focus:ring-2 focus:ring-navy/20";

async function AdminPropertyContent({ params, searchParams }: PageProps) {
  await requireRole("ADMIN");
  const { id } = await params;
  const { notice } = await searchParams;

  const row = await getPropertyRow(id);
  if (!row) notFound();

  const status = describeStatus(row.approvalStatus, row.publication);
  const history = await getReviewHistory(row.id);
  const isApproved = row.approvalStatus === "APPROVED";
  const isLive = row.publication === "PUBLISHED";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex min-w-0 flex-col gap-6">
        <NoticeBanner notice={notice} />

        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={status} />
          <h2 className="min-w-0 text-[20px] font-bold text-ink">{row.title}</h2>
        </div>

        <PropertyForm
          action={updatePropertyAsAdmin.bind(null, row.id)}
          mode="admin"
          submitLabel="Save changes"
          initialValues={{
            title: row.title,
            description: row.description,
            type: row.type,
            listing: row.listing,
            location: row.location,
            address: row.address,
            price: String(row.price),
            priceSuffix: row.priceSuffix ?? "",
            bedrooms: row.bedrooms?.toString() ?? "",
            bathrooms: row.bathrooms?.toString() ?? "",
            sizeSqm: String(row.sizeSqm),
            features: (JSON.parse(row.features) as string[]).join("\n"),
            ownerName: row.ownerName,
            ownerPhone: row.ownerPhone ?? "",
            featured: row.featured ? "on" : "",
          }}
          initialImages={row.images.map((image) => ({ url: image.url, alt: image.alt }))}
          initialVideos={row.videos.map((video) => ({ url: video.url, title: video.title }))}
        />
      </div>

      <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6">
          <h3 className="text-[16px] font-bold text-ink">Submitted by</h3>
          <p className="text-[14px] text-ink">{row.owner.name}</p>
          <p className="text-[13px] text-body">{row.owner.email}</p>
          <Link href={`/admin/properties/${row.id}/preview`} className="text-[13px] font-bold text-navy hover:underline">
            Preview as visitors will see it
          </Link>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6" aria-labelledby="review-heading">
          <h3 id="review-heading" className="text-[16px] font-bold text-ink">Review</h3>

          <form action={reviewProperty.bind(null, row.id)} className="flex flex-col gap-3">
            <label htmlFor="review-note" className="text-[12px] font-bold text-ink">Note to landlord</label>
            <textarea id="review-note" name="note" rows={4} placeholder="Required when rejecting or requesting changes" className={inputClass} />
            <div className="grid gap-2">
              <button name="decision" value="approve" type="submit" className="h-10 rounded-lg bg-green px-4 text-[13px] font-bold text-white hover:opacity-90">
                Approve listing
              </button>
              <ConfirmSubmitButton
                name="decision"
                value="changes"
                message="Ask the landlord to make changes? They will be able to edit and resubmit."
                className="h-10 rounded-lg border border-navy px-4 text-[13px] font-bold text-navy hover:bg-navy hover:text-white"
              >
                Request changes
              </ConfirmSubmitButton>
              <ConfirmSubmitButton
                name="decision"
                value="reject"
                message="Reject this listing? The landlord will see your reason."
                className="h-10 rounded-lg border border-red-300 px-4 text-[13px] font-bold text-red-700 hover:bg-red-50"
              >
                Reject listing
              </ConfirmSubmitButton>
            </div>
          </form>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6" aria-labelledby="publish-heading">
          <h3 id="publish-heading" className="text-[16px] font-bold text-ink">Publishing</h3>
          <p className="text-[13px] text-body">
            {isLive ? "Visible to everyone on the website." : isApproved ? "Approved. Not visible until you publish it." : "Only approved listings can be published."}
          </p>
          {isLive ? (
            <form action={setPublication.bind(null, row.id)}>
              <input type="hidden" name="publish" value="unpublish" />
              <button type="submit" className="h-11 w-full rounded-lg border border-navy text-[14px] font-bold text-navy hover:bg-navy hover:text-white">
                Unpublish
              </button>
            </form>
          ) : (
            <form action={setPublication.bind(null, row.id)}>
              <input type="hidden" name="publish" value="publish" />
              <button type="submit" disabled={!isApproved} className="h-11 w-full rounded-lg bg-yellow text-[14px] font-bold text-ink hover:bg-[#f5b800] disabled:cursor-not-allowed disabled:opacity-50">
                Publish listing
              </button>
            </form>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6" aria-labelledby="feature-heading">
          <h3 id="feature-heading" className="text-[16px] font-bold text-ink">Featured</h3>
          <form action={toggleFeatured.bind(null, row.id)}>
            <Button type="submit" variant="outline" className="w-full">
              {row.featured ? "Remove from featured" : "Mark as featured"}
            </Button>
          </form>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6">
          <h3 className="text-[16px] font-bold text-ink">Review history</h3>
          <ReviewHistory
            items={history.map((item) => ({
              id: item.id,
              action: item.action,
              note: item.note,
              createdAt: item.createdAt,
              actor: { name: item.actor.name, role: item.actor.role },
            }))}
          />
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-white p-6">
          <h3 className="text-[16px] font-bold text-red-700">Delete listing</h3>
          <p className="text-[13px] text-body">This removes the listing, its photos and its history. It cannot be undone.</p>
          <form action={deletePropertyAsAdmin.bind(null, row.id)}>
            <ConfirmSubmitButton
              message="Delete this property permanently? This cannot be undone."
              className="h-10 w-full rounded-lg bg-red-600 px-4 text-[13px] font-bold text-white hover:bg-red-700"
            >
              Delete property
            </ConfirmSubmitButton>
          </form>
        </section>
      </aside>
    </div>
  );
}
