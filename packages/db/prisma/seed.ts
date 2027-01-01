/*
 * Seeds the first admin account and the sample listings.
 *
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=a-strong-password npm run db:seed
 *
 * Safe to re-run: the admin is created or updated, and sample listings are
 * added only when the Property table is empty.
 */
import { db } from "../src/client";
import { hashPassword } from "../src/password";
import { properties } from "./sample-properties";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Administrator";

  if (!email || !password || password.length < 10) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) before seeding.");
  }

  const admin = await db.user.upsert({
    where: { email },
    update: { role: "ADMIN", name },
    create: { email, name, role: "ADMIN", passwordHash: await hashPassword(password) },
  });
  console.log(`Admin ready: ${admin.email}`);

  const existing = await db.property.count();
  if (existing > 0) {
    console.log(`Skipping sample listings: ${existing} properties already exist.`);
    return;
  }

  for (const sample of properties) {
    await db.property.create({
      data: {
        slug: sample.slug,
        title: sample.title,
        description: sample.description,
        type: sample.type,
        listing: sample.listing,
        location: sample.location,
        address: sample.location,
        price: sample.price,
        priceSuffix: sample.priceSuffix ?? null,
        bedrooms: sample.bedrooms ?? null,
        bathrooms: sample.bathrooms ?? null,
        sizeSqm: sample.sizeSqm,
        features: JSON.stringify(sample.features),
        featured: sample.featured,
        approvalStatus: "APPROVED",
        publication: "PUBLISHED",
        ownerName: "LAP Estates",
        ownerId: admin.id,
        createdAt: new Date(sample.postedAt),
        images: {
          create: sample.gallery.map((url, index) => ({
            url,
            alt: `${sample.title}, image ${index + 1}`,
            sortOrder: index,
          })),
        },
        reviews: {
          create: { actorId: admin.id, action: "APPROVED", note: "Sample listing" },
        },
      },
    });
  }
  console.log(`Added ${properties.length} sample listings.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
