export type BlogSection = {
  heading: string;
  paragraphs: string[];
  points?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  seoTitle: string;
  excerpt: string;
  seoDescription: string;
  category: string;
  publishedAt: string;
  publishedDateLabel: string;
  readingTime: string;
  image: string;
  imageAlt: string;
  keywords: string[];
  sections: BlogSection[];
  sources: { label: string; href: string }[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "bdmr-cricket-equipment-makers-in-meerut",
    title: "From Meerut to the Crease: BDMR’s Cricket Equipment Story",
    seoTitle: "BDMR Cricket Equipment Makers in Meerut | Our Story",
    excerpt: "A closer look at BDMR Cricket Solutions, its Meerut roots, cricket gear range and the care behind making equipment for the game.",
    seoDescription: "Learn about BDMR Cricket Solutions, a Meerut cricket equipment maker whose company profile traces its history to 1925 and lists bats, balls, protective gear and accessories.",
    category: "BDMR & Meerut",
    publishedAt: "2026-11-28",
    publishedDateLabel: "28 Nov 2026",
    readingTime: "4 min read",
    image: "/placeholders/categories/cricket-bats.svg",
    imageAlt: "Placeholder illustration of a cricket bat",
    keywords: ["BDMR cricket", "cricket equipment Meerut", "cricket bat manufacturer India"],
    sections: [
      {
        heading: "A cricket making tradition rooted in Meerut",
        paragraphs: [
          "BDMR Cricket Solutions’ company profile traces the business to Meerut, Uttar Pradesh, in 1925. The company describes its work as manufacturing, supplying and exporting cricket gear, with BDM and Jaguar listed as manufacturing brand names.",
          "Meerut is home to a long-established cricket equipment industry. BDMR’s own story is part of that local craft and manufacturing landscape, connecting product development, quality checks and dispatch in one cricket-focused business.",
        ],
      },
      {
        heading: "A range for more than the batter",
        paragraphs: [
          "The BDMR catalogue spans cricket bats and balls as well as batting gloves, wicketkeeping gloves, helmets, leg guards, kit bags, stumps, socks and other accessories. That breadth matters when players and teams want to plan a complete setup rather than shop for one item at a time.",
          "The company’s published catalogue includes English willow bats, red and white leather balls, protective equipment and products under the BDM and Jaguar names. Availability, specifications and order quantities can vary, so confirm the current details with the team before ordering.",
        ],
      },
      {
        heading: "What the company says about making equipment",
        paragraphs: [
          "BDMR describes choosing raw materials, using quality control through production and relying on trained production, quality and dispatch teams. Its product descriptions emphasize practical playing qualities such as balance and pickup in bats, and comfort and protection in protective gear.",
          "For players, those details are useful questions to take into a product conversation. Ask about the model’s intended use, weight or size, available options and how to care for it after purchase.",
        ],
        points: [
          "Compare the exact model and specifications, not only the product category.",
          "Ask which size, fit or variant is available for your role and level.",
          "Confirm current pricing, minimum quantities and delivery before placing an order.",
        ],
      },
      {
        heading: "Explore BDMR cricket gear",
        paragraphs: [
          "Whether you are building a first kit, replacing a worn item or sourcing equipment for a club, start with the role the product needs to play. Then check the model details and speak with BDMR if you need help confirming stock, sizing or a bulk requirement.",
        ],
      },
    ],
    sources: [
      { label: "BDMR Company Profile", href: "https://www.bdmrcricket.com/company-profile.html" },
      { label: "BDMR Official Website", href: "https://www.bdmrcricket.com/" },
    ],
  },
  {
    slug: "how-to-choose-a-cricket-bat",
    title: "How to Choose a Cricket Bat: Willow, Size, Weight and Pickup",
    seoTitle: "How to Choose a Cricket Bat | BDMR Buyer’s Guide",
    excerpt: "Use a practical checklist for choosing a cricket bat: compare willow options, check the fit, feel the pickup and ask about the bat’s preparation.",
    seoDescription: "Choosing a cricket bat? Compare the actual size, weight, pickup, profile, handle and preparation instead of relying on one spec alone.",
    category: "Bat Buying Guide",
    publishedAt: "2026-11-28",
    publishedDateLabel: "28 Nov 2026",
    readingTime: "6 min read",
    image: "/placeholders/categories/cricket-bats.svg",
    imageAlt: "Placeholder illustration of a cricket bat",
    keywords: ["how to choose a cricket bat", "English willow cricket bat", "Kashmir willow cricket bat", "cricket bat size and weight"],
    sections: [
      {
        heading: "Start with the player and the format",
        paragraphs: [
          "A good cricket bat is one you can control through the shots you actually play. Before comparing models, think about the player’s height, strength, batting role, match format and how often the bat will be used in nets or games.",
          "For a junior player, a bat that is too long or heavy can make it harder to move the blade comfortably. For an adult, the same model may feel entirely different. Use a current size guide as a starting point, then check the bat in a normal stance with a coach or retailer if possible.",
        ],
      },
      {
        heading: "Compare English willow and Kashmir willow options",
        paragraphs: [
          "English willow and Kashmir willow are different material options used in cricket bats, and BDMR’s product range includes English willow bats alongside the Kashmir willow category in this store. Do not treat the label alone as a complete performance rating: models can differ in shape, weight, finish and preparation.",
          "Ask which willow and model you are comparing, then look at the actual bat’s condition and specifications. Price, intended use and availability matter too. Confirm the details for the particular bat rather than assuming that every bat within a willow category will feel alike.",
        ],
      },
      {
        heading: "Check weight, balance and pickup",
        paragraphs: [
          "The number on a scale is only part of how a bat feels. Pickup is the way the bat moves in your hands, affected by the profile and balance as well as its total weight. If you can, hold a few bats of similar weight and rehearse a controlled backlift and swing.",
          "A bat that feels manageable can be more useful than a heavier model with impressive-looking dimensions. BDMR’s own bat listings call attention to balance, pickup, edges and the sweet spot, so those are sensible points to ask about when comparing models.",
        ],
        points: [
          "Try a controlled lift and swing with the bat held as you normally bat.",
          "Check whether the bat’s length and handle suit the player.",
          "Ask where the model’s sweet spot sits and what that profile is designed for.",
        ],
      },
      {
        heading: "Ask about handle, preparation and protection",
        paragraphs: [
          "The handle affects grip and feel. Check that the grip is secure and comfortable for the player, and ask whether any model-specific preparation is recommended before using a new bat with a hard ball.",
          "Before buying, confirm whether the bat is ready for play or needs preparation, what protective facing is included and how the manufacturer recommends caring for the blade. These details can differ between products and should come from the seller or maker.",
        ],
      },
      {
        heading: "A quick cricket bat buying checklist",
        paragraphs: [
          "Choose by fit and feel, then verify the written specifications and current availability. If you are comparing BDMR English willow and Kashmir willow cricket bats, contact the team with the player’s age or height, preferred size and intended use so they can help narrow the options.",
        ],
        points: [
          "Player fit and bat size",
          "Willow type and exact model",
          "Actual weight, balance and pickup",
          "Profile, sweet spot and handle feel",
          "Preparation, protection and current price",
        ],
      },
    ],
    sources: [
      { label: "BDMR Cricket Bat Range", href: "https://www.bdmrcricket.com/" },
      { label: "BDMR Company Profile", href: "https://www.bdmrcricket.com/company-profile.html" },
    ],
  },
  {
    slug: "cricket-kit-checklist-for-club-players",
    title: "A Practical Cricket Kit Checklist for Club and Academy Players",
    seoTitle: "Cricket Kit Checklist for Club and Academy Players",
    excerpt: "Plan a complete cricket kit with a role-based checklist for batting, wicketkeeping, training, match day and kit care.",
    seoDescription: "Use this cricket kit checklist to plan bats, balls, pads, gloves, helmets, clothing and accessories for club and academy cricket.",
    category: "Player Essentials",
    publishedAt: "2026-11-28",
    publishedDateLabel: "28 Nov 2026",
    readingTime: "5 min read",
    image: "/placeholders/categories/cricket-kit.svg",
    imageAlt: "Placeholder illustration of a cricket kit",
    keywords: ["cricket kit checklist", "cricket gear for club players", "cricket equipment list", "academy cricket kit"],
    sections: [
      {
        heading: "Build the kit around the player’s role",
        paragraphs: [
          "A cricket kit changes with the player’s role and level. A batter, wicketkeeper and bowler share some essentials, but their main equipment and protective needs are not identical. Start by asking what the player is expected to do in matches and training.",
          "For academy and club players, label items clearly and check fit at the start of each season. Children can outgrow pads, gloves and shoes quickly, while regularly used equipment may need replacement before it looks worn out.",
        ],
      },
      {
        heading: "Batting essentials",
        paragraphs: [
          "A batter’s core kit usually begins with a bat that fits the player, batting gloves, leg guards and an appropriate helmet. Depending on the player and local rules, additional protection such as an abdominal guard, thigh guard, chest guard or arm protection may be needed.",
          "Check that the gloves allow a secure hold and that pads stay in position when the player moves. Protective equipment should fit correctly and be used as intended; a loose or damaged item should be checked before the next session.",
        ],
        points: ["Cricket bat matched to the player", "Batting gloves", "Batting pads", "Helmet", "Additional guards suited to the player"],
      },
      {
        heading: "Wicketkeeping and team equipment",
        paragraphs: [
          "A wicketkeeper needs equipment designed for keeping, including wicketkeeping gloves and leg guards. Inner gloves and other accessories can be selected based on fit, comfort and the keeper’s preference.",
          "For teams and academies, include practice and match balls, stumps, kit bags and a way to keep shared equipment organized. A separate bag compartment for footwear or used clothing can also help keep the rest of the kit clean.",
        ],
        points: ["Wicketkeeping gloves and inner gloves", "Keeping leg guards", "Red or white balls suited to the match", "Stumps and practice accessories", "A kit bag sized for the player’s equipment"],
      },
      {
        heading: "Clothing, footwear and small accessories",
        paragraphs: [
          "Comfortable clothing and footwear help players train and move freely. Check the team or tournament dress requirements before buying, and make sure footwear matches the playing surface.",
          "Small items are easy to forget. Bat grips, socks, caps and wrist bands are useful to keep in the bag, along with any personal items the player needs for training. Replace worn grips and check that accessories do not interfere with safe movement.",
        ],
      },
      {
        heading: "Before the first practice or match",
        paragraphs: [
          "Lay the equipment out, check sizes and condition, and ask the coach whether anything specific is required. BDMR’s range covers bats, balls, protective gear, kit bags, clothing and accessories; contact the team to confirm current models, sizes and availability for a complete order.",
        ],
        points: ["Try on protective items with the clothing used in play.", "Check the bat, grip, bag zips and protective gear for damage.", "Confirm the ball type, clothing and equipment requirements with the team or venue."],
      },
    ],
    sources: [
      { label: "BDMR Official Product Range", href: "https://www.bdmrcricket.com/" },
      { label: "BDMR Company Profile", href: "https://www.bdmrcricket.com/company-profile.html" },
    ],
  },
  {
    slug: "cricket-bat-care-and-maintenance",
    title: "Cricket Bat Care: A Simple Preparation and Maintenance Routine",
    seoTitle: "Cricket Bat Care and Maintenance Guide | BDMR",
    excerpt: "Protect your cricket bat with a careful routine for preparation, storage and regular checks, while following the instructions for your specific model.",
    seoDescription: "Learn practical cricket bat care: confirm preparation, keep the bat dry, store it safely and check for damage after use.",
    category: "Care & Maintenance",
    publishedAt: "2026-11-28",
    publishedDateLabel: "28 Nov 2026",
    readingTime: "5 min read",
    image: "/placeholders/categories/accessories.svg",
    imageAlt: "Placeholder illustration of cricket accessories",
    keywords: ["cricket bat care", "cricket bat maintenance", "prepare a new cricket bat", "cricket bat storage"],
    sections: [
      {
        heading: "Check how the bat was prepared",
        paragraphs: [
          "Before using a new cricket bat, ask the seller or manufacturer whether it has been prepared for play and what additional steps are recommended. Preparation can vary by bat, protective facing and maker, so do not assume every blade needs the same treatment.",
          "Some manufacturers recommend gradual knocking-in and controlled net testing before using a bat in a match. Follow the instructions for your specific bat; if the preparation status is unclear, ask the supplier before applying oil or striking the blade.",
        ],
      },
      {
        heading: "Keep the bat dry and store it carefully",
        paragraphs: [
          "After a session, wipe off surface moisture and allow the bat to dry naturally before returning it to its cover or kit bag. Keep it away from damp storage, direct heat and long periods inside a hot vehicle.",
          "Use a bat cover when packing it with shoes, stumps or other hard equipment. This reduces unnecessary knocks and scratches while the kit is being carried.",
        ],
        points: ["Dry the bat naturally after play.", "Store it in a cool, dry place.", "Keep it protected from loose equipment in the kit bag."],
      },
      {
        heading: "Inspect the blade and handle after play",
        paragraphs: [
          "A short check after nets or a match can catch wear early. Look over the face, edges, toe and handle for changes, and check whether the grip or protective sheet has started to move.",
          "Small marks can be normal on a used bat, but a deep split, loose handle or damage that changes the feel should be assessed before the next hard-ball session. Ask a qualified repairer or the bat maker for advice instead of trying an uncertain repair.",
        ],
      },
      {
        heading: "Use a simple end-of-season routine",
        paragraphs: [
          "At the end of the season, clean the bat, check the handle and blade, and note any repairs or replacement parts needed before the next season begins. Replacing a worn grip or arranging a professional assessment early can prevent last-minute kit problems.",
          "BDMR’s product information emphasizes model-specific construction and quality checks. For an English willow or other BDMR bat, contact the team for its current preparation and care advice before treating the blade.",
        ],
      },
    ],
    sources: [
      { label: "BDMR Official Website", href: "https://www.bdmrcricket.com/" },
      { label: "Gray-Nicolls: How to Care for Your New Bat", href: "https://www.gray-nicolls.co.uk/blogs/the-game/how-to-care-for-your-bat" },
    ],
  },
];

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}

export function getBlogStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}
