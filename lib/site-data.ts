import type { CommerceRecordReference } from "@/lib/commerce/types";

export type StoreCategory = {
  name: string;
  slug: string;
  image: string;
  subcategories: string[];
  commerceId?: CommerceRecordReference["categoryId"];
};

export const storeCategories: StoreCategory[] = [
  {
    name: "Cricket Bats",
    slug: "cricket-bats",
    image: "/categories/bat.webp",
    subcategories: ["English Willow Bats", "Kashmir Willow Bats", "Other Bats"],
  },
  {
    name: "Cricket Balls",
    slug: "cricket-balls",
    image: "/categories/ball.webp",
    subcategories: ["White Leather Ball", "Red Leather Ball"],
  },
  {
    name: "Cricket Kit",
    slug: "cricket-kit",
    image: "/categories/kit.webp",
    subcategories: ["Kashmir Willow Cricket Kit", "English Willow Cricket Kit"],
  },
  {
    name: "Protective Gears",
    slug: "protective-gears",
    image: "/categories/protective-gears.webp",
    subcategories: [
      "Batting Pad",
      "Batting Gloves",
      "Keeping Pad",
      "Helmet",
      "Keeping Gloves",
      "Other Protective Gear",
    ],
  },
  {
    name: "Clothing",
    slug: "clothing",
    image: "/categories/clothing.webp",
    subcategories: ["T-shirt", "Lower", "Hat", "Shoes", "Socks", "Other Clothing"],
  },
  {
    name: "Accessories",
    slug: "accessories",
    image: "/categories/accessories.webp",
    subcategories: ["Bat Grips", "Stumps", "Caps", "Wrist Bands", "Other Accessories"],
  },
];

export type StoreProduct = {
  id: string;
  commerceIds?: {
    productId?: CommerceRecordReference["productId"];
    variantId?: CommerceRecordReference["variantId"];
    categoryId?: CommerceRecordReference["categoryId"];
  };
  name: string;
  subtitle: string;
  priceLabel: string;
  purchaseNote: string;
  badge: string;
  categorySlug: string;
  subcategory: string;
  image: string;
  description: string;
};

export const storeProducts: StoreProduct[] = [
  {
    id: "bdm-english-willow",
    name: "BDM English Willow Cricket Bat",
    subtitle: "English willow · Balanced pickup",
    priceLabel: "₹25,000 / unit*",
    purchaseNote: "Published supplier price · MOQ 10 units",
    badge: "Featured",
    categorySlug: "cricket-bats",
    subcategory: "English Willow Bats",
    image: "/placeholders/products/bat.svg",
    description:
      "Handcrafted from premium English willow with thick edges, a large sweet spot and a cane handle for shock absorption.",
  },
  {
    id: "bdm-dynamic-power",
    name: "BDM Dynamic Power Cricket Bat",
    subtitle: "English willow · Professional play",
    priceLabel: "₹35,000 / unit*",
    purchaseNote: "Published supplier price · MOQ 10 units",
    badge: "Popular",
    categorySlug: "cricket-bats",
    subcategory: "English Willow Bats",
    image: "/placeholders/products/bat.svg",
    description: "A lightweight bat designed for power and control, with thick edges and a large sweet spot.",
  },
  {
    id: "bdmr-don",
    name: "BDMR Don Cricket Bat",
    subtitle: "English willow · Full size",
    priceLabel: "₹11,999 / piece*",
    purchaseNote: "Published price · Please confirm current availability",
    badge: "BDMR Series",
    categorySlug: "cricket-bats",
    subcategory: "Other Bats",
    image: "/placeholders/products/bat.svg",
    description: "A BDMR English willow bat listed for players looking for a full-size match bat.",
  },
  {
    id: "kingfisher-red-ball",
    name: "Kingfisher Match Red Leather Ball",
    subtitle: "Red leather · Match ball",
    priceLabel: "Request a quote",
    purchaseNote: "Pricing and order quantity confirmed by BDMR",
    badge: "Match Day",
    categorySlug: "cricket-balls",
    subcategory: "Red Leather Ball",
    image: "/placeholders/products/ball.svg",
    description: "A stitched red leather match ball from BDMR Cricket Solutions’ listed range.",
  },
  {
    id: "white-leather-ball",
    name: "White Leather Ball",
    subtitle: "White leather · Match and practice",
    priceLabel: "Request a quote",
    purchaseNote: "Pricing and order quantity confirmed by BDMR",
    badge: "Match Day",
    categorySlug: "cricket-balls",
    subcategory: "White Leather Ball",
    image: "/placeholders/products/ball.svg",
    description: "A white leather cricket ball from BDMR’s listed cricket ball range.",
  },
  {
    id: "bdm-premium-kitbag",
    name: "BDM Premium Kit Bag",
    subtitle: "Multiple compartments · Water-resistant base",
    priceLabel: "Request a quote",
    purchaseNote: "Source listing has inconsistent unit pricing; confirm quote",
    badge: "Roomy Carry",
    categorySlug: "cricket-kit",
    subcategory: "Kashmir Willow Cricket Kit",
    image: "/placeholders/products/kit.svg",
    description: "A spacious bag with multiple compartments, a separate shoe pocket and padded shoulder straps.",
  },
  {
    id: "dynamic-super-gloves",
    name: "Dynamic Super Batting Gloves",
    subtitle: "Batting gloves · White/Red",
    priceLabel: "₹3,150 / pair*",
    purchaseNote: "Published supplier price · confirm sizing and availability",
    badge: "Player Pick",
    categorySlug: "protective-gears",
    subcategory: "Batting Gloves",
    image: "/placeholders/products/gloves.svg",
    description: "BDM batting gloves designed for grip, comfort and protection through long batting sessions.",
  },
  {
    id: "platinum-helmet",
    name: "Platinum Cricket Helmet",
    subtitle: "Protective gear · Adjustable fit",
    priceLabel: "Request a quote",
    purchaseNote: "Pricing and order quantity confirmed by BDMR",
    badge: "Protection",
    categorySlug: "protective-gears",
    subcategory: "Helmet",
    image: "/placeholders/categories/protective-gears.svg",
    description: "A protective helmet in BDMR’s cricket equipment range.",
  },
  {
    id: "armstrong-leg-guard",
    name: "Armstrong Leg Guard",
    subtitle: "Batting protection · Lightweight profile",
    priceLabel: "Request a quote",
    purchaseNote: "Pricing and order quantity confirmed by BDMR",
    badge: "Protection",
    categorySlug: "protective-gears",
    subcategory: "Batting Pad",
    image: "/placeholders/products/kit.svg",
    description: "A batting leg guard from BDMR’s protective equipment range.",
  },
  {
    id: "commander-keeping-gloves",
    name: "Commander Wicket Keeping Gloves",
    subtitle: "Wicket keeping · Secure grip",
    priceLabel: "Request a quote",
    purchaseNote: "Pricing and order quantity confirmed by BDMR",
    badge: "Keeper’s Choice",
    categorySlug: "protective-gears",
    subcategory: "Keeping Gloves",
    image: "/placeholders/products/gloves.svg",
    description: "Wicket keeping gloves from BDMR’s cricket protection range.",
  },
  {
    id: "bdm-socks",
    name: "BDM Cricket Socks",
    subtitle: "Cricket essentials · Soft and breathable",
    priceLabel: "Request a quote",
    purchaseNote: "Pricing and order quantity confirmed by BDMR",
    badge: "Essential",
    categorySlug: "clothing",
    subcategory: "Socks",
    image: "/placeholders/categories/clothing.svg",
    description: "Cricket socks listed in BDMR’s apparel and accessory range.",
  },
  {
    id: "cricket-stumps",
    name: "Cricket Stumps",
    subtitle: "Practice and match equipment",
    priceLabel: "Request a quote",
    purchaseNote: "Pricing and order quantity confirmed by BDMR",
    badge: "Essential",
    categorySlug: "accessories",
    subcategory: "Stumps",
    image: "/placeholders/categories/accessories.svg",
    description: "Cricket stumps listed in BDMR’s equipment catalogue.",
  },
  {
    id: "wrist-band-caps",
    name: "Wrist Band and Caps",
    subtitle: "Cricket accessories",
    priceLabel: "Request a quote",
    purchaseNote: "Pricing and order quantity confirmed by BDMR",
    badge: "Accessory",
    categorySlug: "accessories",
    subcategory: "Caps",
    image: "/placeholders/categories/accessories.svg",
    description: "Caps and wrist accessories from BDMR’s cricket range.",
  },
];

export const featuredProducts = [storeProducts[0], storeProducts[6], storeProducts[3], storeProducts[5]];
export const productFilters = ["All Products", "Bats", "Kits", "Accessories"];
export const heroSlides = [
  {
    image: "/carousel/hero-match.png",
    eyebrow: "BDMR CRICKET GEAR",
    title: "Professional",
    highlight: "Cricket Gear",
    ending: "for Every Player",
    description: "High-performance bats, kits and accessories trusted by cricketers across India.",
    cta: "Shop Bats",
    href: "/shop/cricket-bats",
  },
  {
    image: "/carousel/hero-craft.png",
    eyebrow: "CRAFTED IN MEERUT",
    title: "Find Your",
    highlight: "Match Bat",
    ending: "Built for Your Game",
    description: "Explore English willow, Kashmir willow and other cricket bats from BDMR.",
    cta: "Explore Bats",
    href: "/shop/cricket-bats",
  },
  {
    image: "/carousel/hero-team.png",
    eyebrow: "GEAR FOR THE WHOLE XI",
    title: "Ready for",
    highlight: "Every Innings",
    ending: "From Nets to Match Day",
    description: "Complete your cricket kit with protection, clothing and accessories.",
    cta: "Shop Cricket Kit",
    href: "/shop/cricket-kit",
  },
];
export const storeBenefits = [
  { title: "Genuine BDMR Products", icon: "shield" },
  { title: "Pan India Delivery", icon: "truck" },
  { title: "Secure Payments", icon: "lock" },
  { title: "Easy Returns", icon: "return" },
];

export const storeRatingAndReviews = {
  rating: 4.4,
  reviewCount: 256,
  ratingBreakdown: [
    { stars: 5, percentage: 65 },
    { stars: 4, percentage: 17 },
    { stars: 3, percentage: 8 },
    { stars: 2, percentage: 1 },
    { stars: 1, percentage: 9 },
  ],
  reviews: [
    {
      quote: "Good response and given excellent explanation for my requirements",
      reviewer: "Prabakaran",
      product: "BDM Cricket Ball",
    },
    {
      quote: "Amazing products and great customer experiences. Loved thoroughly.",
      reviewer: "MAK Infratech",
      product: "BDM Cricket Bat",
    },
  ],
  sourceUrl: "https://www.bdmcricket.net/testimonial.html",
  snapshotDate: "2026-12-16",
};

export const companyDetails = {
  name: "BDMR Cricket Solutions",
  established: "1925",
  employees: "150",
  businessType: "Manufacturer · Supplier · Exporter",
  address: "43, Victoria Park Sports Colony, Meerut – 250001, Uttar Pradesh, India",
  phoneDisplay: "08045 476020",
  phoneLink: "+918045476020",
  gst: "09AKQPC6801R1ZI",
  brands: "BDM and Jaguar",
  about:
    "Founded in Meerut in 1925, BDMR Cricket Solutions makes cricket equipment for players and teams. Its range includes bats, balls, protective gear, kit bags and cricket accessories, supported by manufacturing, quality control and dispatch teams.",
};

export const siteNavigation = [
  { label: "Shop", href: "#shop-menu" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];
