# Landing page

The homepage follows the supplied BDMR desktop and mobile UI references: dark BDMR header and hero, red calls to action, white product surface, category tiles, featured products, promotions, and a desktop information rail. Mobile uses a compact header and fixed bottom navigation. Product imagery is replaceable SVG placeholder artwork under `public/placeholders/`.

## Content and future data

| Area | Current state | Later source |
| --- | --- | --- |
| Header and navigation | Shop mega menu plus About and Contact routes; account/search/cart are display-only | Account, search, cart state |
| Hero | Static positioning and campaign copy with CSS illustration | CMS campaign and approved BDMR photography |
| Categories/subcategories | Data in `lib/site-data.ts`; category SVGs in `public/placeholders/categories/` | Zoho/custom catalog taxonomy and final category photography |
| Featured products/prices | Presentation data in `lib/site-data.ts`; product SVGs in `public/placeholders/products/` | Commerce adapter |
| Newsletter | Visual form only | Email service endpoint |

The page begins at mobile widths, stacks page sections vertically, and uses two product columns on phones. The mobile Shop menu expands category/subcategory links; laptops show a hover/focus mega menu. The mobile bottom navigation remains visible on small screens. Search, filters, wishlist, cart, and newsletter actions are display-only until they receive state and service integrations.

## Live company information used

- BDMR Cricket Solutions, established in 1925; manufacturer, supplier and exporter; 150 employees; BDM and Jaguar manufacturing brand names.
- Contact page lists 43, Victoria Park Sports Colony, Meerut, Uttar Pradesh, and 08045476020. The company profile page has a different address, so the Contact Us page was preferred for contact details.
- Product examples and available price labels are drawn from the official catalog. Supplier prices may have minimum quantities and some categories are quote-only; confirm current pricing and availability with BDMR.
