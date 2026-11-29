# BDMR Project Memory

## Current phase

Responsive storefront frontend with landing, About, Contact, category listing, individual product details, local cart and profile draft, and cricket journal routes. Zoho Commerce integration, authentication and checkout are planned but not connected.

## Product direction

- BDMR is a Meerut-based cricket equipment brand.
- Design follows the supplied BDMR desktop and mobile references: dark navy header and hero, red actions, white catalog surface and mobile-first stacking.
- Categories, sample products, company details and campaign copy remain local presentation data.
- SVG category and product artwork is temporary and replaceable.

## Technical baseline

- Next.js 16.4.6 App Router, React 19.3, Tailwind CSS 4.3.
- Keep app/ for routing and route composition; keep feature implementation inside modules/.
- Shared header, footer and brand mark are in component/. Installed Shadcn primitives are in components/ui/.
- Route pages are Server Components by default. Keep browser interactions in small client components.
- Read relevant local Next.js guidance before changing routing or framework APIs.

## Architecture and UI rules

- Each module owns its components, hooks and data. Use component/ for genuinely shared UI.
- Prefer small reusable components and check Shadcn before creating controls.
- Use Tailwind utilities; add custom CSS only when necessary.
- Keep frontend site data in lib/site-data.ts.
- Zoho transport types belong in lib/commerce/schema.ts. Do not connect APIs until asked; any future credentials and protected API calls stay server-side.
- Product and category records can carry optional Zoho IDs. Never invent remote IDs.
- Homepage sections stack vertically on mobile. The desktop Shop menu uses Shadcn Navigation Menu; mobile opens a category and subcategory list.
- Contact form, search, wishlist and newsletter actions remain preview-only. Cart and profile drafts persist locally; checkout, authentication and Zoho API calls are not connected.

## Working agreement

1. Read this file before each implementation batch and update it after the batch.
2. Keep developer documentation in docs/ current with the code.
3. Preserve a scalable boundary between display models and future commerce API payloads.

## Activity log

- 2026-11-28: Inspected the starter app and local Next.js 16 App Router guidance; created maintained project memory and initial documentation.
- 2026-11-28: Established the modular architecture and UI rules with the user; rebuilt the storefront landing page and added About, Contact, category and subcategory product routes.
- 2026-11-28: Added replaceable SVG artwork and verified company/product presentation details against BDMR's official website. Supplier prices and minimum quantities are marked for confirmation.
- 2026-11-28: Fixed build issues around icon exports, request-time dates and dynamic category route params. Earlier lint and production build passed.
- 2026-11-28: Installed Shadcn Carousel, Navigation Menu, Card, Input and Textarea.
- 2026-11-28: Rebuilt the homepage hero as a looping, keyboard-accessible Shadcn Carousel with indicators and campaign data in lib/site-data.ts.
- 2026-11-28: Replaced the desktop Shop dropdown with Shadcn Navigation Menu and kept mobile category/subcategory navigation. Added Blog links to desktop, mobile and footer navigation.
- 2026-11-28: Replaced product cards, contact form controls and newsletter controls with Shadcn primitives.
- 2026-11-28: Added Zoho Commerce transport types for products, variants, categories, media, customer profiles, addresses, cart items and pagination, plus optional crosswalk IDs on local presentation records.
- 2026-11-28: Added four SEO-focused blog articles, article index and detail modules with metadata and BlogPosting structured data.
- 2026-11-28: Updated project documentation for architecture, landing page, blog content and future Zoho integration.
- 2026-11-28: Adjusted Shadcn Carousel's initial Embla state sync to run on the next animation frame and added cleanup for both selection and reinitialization listeners after lint reported the generated synchronous effect.
- 2026-11-28: Final npm run lint, webpack production build, and git diff --check passed. Blog index, all four article routes, homepage and existing catalog routes build successfully.
- 2026-11-28: Installed the Shadcn Dialog primitive for the landing-page category picker. The sandboxed registry request was blocked by DNS, and the authorized CLI retry created components/ui/dialog.tsx.
- 2026-11-28: Replaced the landing category and featured product grids with horizontal Shadcn Carousels and chevron controls. Added a category picker Dialog, removed the featured filters, linked product cards to detail routes, and enabled five-second looping hero autoplay while respecting reduced-motion preferences.
- 2026-11-28: Switched the shared brand mark to the provided SVG and changed the mobile bottom navigation to Home, Categories, Offers, Blog and Account.
- 2026-11-28: Added the cart context/provider and header cart indicator. The browser-only cart persists product IDs and quantities in local storage until Zoho cart integration is connected.
- 2026-11-28: Extended the Zoho transport schema with typed add-to-cart requests and cart response envelopes; continuing with product detail, cart and account modules.
- 2026-11-28: Added a dedicated product detail module and statically generated /products/[slug] routes with metadata, local cart add controls, product details and related items.
- 2026-11-28: Added a dedicated cart module with local quantity editing, indicative priced subtotal and quote notes, plus a profile module with a Zoho-shaped contact/address draft saved locally until account APIs are connected.
- 2026-11-28: Exposed cart hydration state to prevent empty-cart flicker, moved mobile navigation into the shared app layout, and linked the featured-products section to the mobile menu anchor.
- 2026-11-28: Checked cart/profile transport details against Zoho's official Storefront API docs, corrected the cart response to the documented direct payload and `sub_total` field, and expanded the architecture and module handoff docs.
- 2026-11-28: Lint and production webpack build pass; all product detail routes, /cart and /account are included in static route generation. The build surfaced a missing metadataBase warning, which is being cleaned up before handoff.
- 2026-11-28: Set the official BDMR domain as the root metadataBase so social image metadata resolves against the storefront domain.
- 2026-11-28: Re-ran ESLint, the production webpack build and git diff --check after the final metadata update; all passed with no metadataBase warning. New /products/[slug], /cart and /account routes were generated.
- 2026-11-28: Fixed landing carousel controls for desktop visibility and overflow, simplified the View All dialog to category tiles only, switched the header mark to the transparent PNG at a larger contained size, and moved the mobile hamburger to the right edge.
- 2026-11-28: Re-ran ESLint, webpack production build and git diff --check after the landing fixes; all passed.
- 2026-11-28: Kept the shared brand mark on public/logo/logo.webp, widened the desktop category dialog and constrained its tiles to responsive grid rows, and matched featured carousel item widths to category tiles. Updated landing-page docs.
- 2026-11-28: Verified the category dialog and featured card sizing updates with ESLint, the production webpack build and git diff --check; all passed.
- 2026-11-28: Inspected public/carousel/carousel1.png; it is a transparent equipment cutout, not suitable as a full-bleed hero. Generated an original wide stadium batter image for the first distinct carousel slide.
- 2026-11-28: Generated a second distinct wide campaign image showing bat craftsmanship in a Meerut workshop for the bat-selection slide.
- 2026-11-28: Generated a third distinct academy practice image for the final campaign slide so no slide reuses the same hero art.
- 2026-11-28: Copied three original 1536×1024 campaign images into public/carousel for stadium play, bat craftsmanship and academy practice.
- 2026-11-28: Replaced CSS hero artwork with three unique local campaign photos, removed Custom Bats, What’s New and Deals/Offers landing panels, redirected the mobile Offers shortcut to featured gear, and updated landing-page docs.
- 2026-11-28: Verified carousel image wiring and landing removals with ESLint, the webpack production build and git diff --check; all passed.
- 2026-11-28: Edited the academy carousel image so the bowler faces the batsman and the delivery travels toward the wicket; reviewed the corrected composition before updating the asset.
- 2026-11-28: Replaced public/carousel/hero-team.png with the corrected 1536×1024 image; carousel data continues to reference the same path.
