/*
 * Client-safe property helpers: list constants, URL parsing, filtering and
 * sorting. Client components import from here. Do not import database code
 * into this file, or the Prisma client will be bundled into the browser.
 */
import {
  LISTING_TYPE_VALUES,
  PROPERTY_TYPE_VALUES,
} from "@lap/core";
import type {
  ListingType,
  Property,
  PropertyFilters,
  PropertyType,
  SortKey,
} from "@lap/core";

export const propertyTypes: PropertyType[] = [...PROPERTY_TYPE_VALUES];
export const listingTypes: ListingType[] = [...LISTING_TYPE_VALUES];

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured first" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "size-desc", label: "Largest first" },
];

export function parseSort(value?: string): SortKey {
  const match = sortOptions.find((option) => option.value === value);
  return match ? match.value : "featured";
}

export function parseType(value?: string): PropertyType | "All" {
  return propertyTypes.find((type) => type === value) ?? "All";
}

export function parseListing(value?: string): ListingType | "All" {
  return listingTypes.find((listing) => listing === value) ?? "All";
}

export function filterProperties(list: Property[], filters: PropertyFilters): Property[] {
  const query = filters.query.trim().toLowerCase();

  return list.filter((property) => {
    if (filters.type !== "All" && property.type !== filters.type) return false;
    if (filters.listing !== "All" && property.listing !== filters.listing) return false;
    if (!query) return true;

    const haystack = `${property.title} ${property.location} ${property.type}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function sortProperties(list: Property[], sort: SortKey): Property[] {
  const copy = [...list];

  switch (sort) {
    case "newest":
      return copy.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "size-desc":
      return copy.sort((a, b) => b.sizeSqm - a.sizeSqm);
    case "featured":
    default:
      return copy.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.postedAt.localeCompare(a.postedAt);
      });
  }
}
