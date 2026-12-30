import type { Property } from "../types/property";

const warehousePhoto = "/images/real-estate/warehouse.jpg";
const officePhoto = "/images/real-estate/office.jpg";
const homePhoto = "/images/real-estate/home.jpg";
const lagosPhoto = "/images/real-estate/lagos-skyline.jpg";

/**
 * Sample listings for the local catalogue. Replace with verified live listings
 * before presenting these properties as currently available.
 */
export const properties: Property[] = [
  {
    slug: "modern-warehouse-apapa",
    title: "Modern Warehouse, Apapa Industrial",
    location: "Apapa, Lagos",
    type: "Warehouse",
    listing: "For lease",
    price: 45_000_000,
    priceSuffix: "/ year",
    sizeSqm: 4200,
    description:
      "A clear-span warehouse with heavy-duty flooring, dock-level loading bays and a fenced truck turning yard. Ideal for distribution, cold-chain staging or bonded storage close to the port.",
    features: ["Loading bays", "24-hour security", "Backup power", "Truck turning yard"],
    featured: true,
    postedAt: "2026-11-02",
    gallery: [warehousePhoto],
  },
  {
    slug: "logistics-hub-ikeja",
    title: "Logistics Hub, Ikeja Cargo Village",
    location: "Ikeja, Lagos",
    type: "Warehouse",
    listing: "For lease",
    price: 28_500_000,
    priceSuffix: "/ year",
    sizeSqm: 2600,
    description:
      "Compact logistics facility with office mezzanine and direct access to the main cargo route. Suited to e-commerce fulfilment and last-mile operators.",
    features: ["Office mezzanine", "Drive-in access", "Fibre-ready", "Generator house"],
    featured: false,
    postedAt: "2026-10-18",
    gallery: [warehousePhoto],
  },
  {
    slug: "office-floor-victoria-island",
    title: "Office Floor, Victoria Island",
    location: "Victoria Island, Lagos",
    type: "Commercial",
    listing: "For sale",
    price: 185_000_000,
    sizeSqm: 320,
    description:
      "Open-plan office floor in a well-maintained block with lift access, reserved parking and strong corporate tenancy in the area.",
    features: ["Lift access", "Reserved parking", "Air conditioning", "Reception area"],
    featured: true,
    postedAt: "2026-11-20",
    gallery: [officePhoto],
  },
  {
    slug: "terrace-house-lekki",
    title: "Four-Bedroom Terrace, Lekki Phase 1",
    location: "Lekki Phase 1, Lagos",
    type: "Residential",
    listing: "For sale",
    price: 240_000_000,
    bedrooms: 4,
    bathrooms: 5,
    sizeSqm: 380,
    description:
      "Fully detached-feel terrace with a private courtyard, boys' quarters and generous living spaces. Walking distance to shops and schools.",
    features: ["Private courtyard", "Boys' quarters", "Fitted kitchen", "Gated estate"],
    featured: true,
    postedAt: "2026-11-27",
    gallery: [homePhoto],
  },
  {
    slug: "apartment-ajah",
    title: "Three-Bedroom Apartment, Ajah",
    location: "Ajah, Lagos",
    type: "Residential",
    listing: "For lease",
    price: 6_500_000,
    priceSuffix: "/ year",
    bedrooms: 3,
    bathrooms: 3,
    sizeSqm: 180,
    description:
      "Bright apartment on a secure estate with ensuite bedrooms, a balcony and 24-hour power supply.",
    features: ["Ensuite bedrooms", "Balcony", "24-hour power", "Estate security"],
    featured: false,
    postedAt: "2026-09-30",
    gallery: [homePhoto],
  },
  {
    slug: "industrial-land-epe",
    title: "Industrial Land, Epe Free Zone Corridor",
    location: "Epe, Lagos",
    type: "Land",
    listing: "For sale",
    price: 95_000_000,
    sizeSqm: 10_000,
    description:
      "Level, titled plot in a planned industrial corridor with road frontage and utilities nearby. Suitable for warehousing or manufacturing.",
    features: ["Titled plot", "Road frontage", "Utilities nearby", "Survey plan available"],
    featured: false,
    postedAt: "2026-08-14",
    gallery: [lagosPhoto],
  },
];
