# BDMR Project Memory

## Current phase

Frontend foundation — homepage, company pages, navigation, and category-based catalog pages.

## Product direction

- BDMR is a Meerut-based cricket equipment brand.
- The initial scope is a responsive storefront UI only; Zoho Commerce and the custom backend will be integrated later.
- Visual direction follows the supplied BDMR-specific desktop/mobile references: dark navy shell, white storefront surface, red actions, category/product rows, desktop side rail, and mobile bottom navigation.

## Technical baseline

- Next.js 16.4.6 App Router, React 19.3, Tailwind CSS 4.3.
- Route pages are Server Components by default. Keep interaction in narrowly scoped client components when needed.
- Use `next/image` for future raster assets placed in `public/`, with meaningful `alt` text and responsive `sizes`.

## Architecture and UI rules

- Keep `app/` for routing and route composition only; build feature modules under `/modules`.
- Each module owns its components, hooks, and related feature code. Place genuinely shared components in the root `/component` folder.
- Prefer small, reusable components over large page components.
- Use Tailwind CSS utilities. Add custom CSS only when it is essential and Tailwind is not a suitable solution.
- Before creating a custom UI component, inspect the installed Shadcn component set and reuse a relevant component when available.
- This phase is frontend-only. Keep site-wide presentation data in `/lib/site-data.ts`; do not connect commerce services until that phase is requested.
- Treat these guidelines as the current architecture source of truth. The previous landing-page prototype was removed by the user and must not be restored unless asked.
- The current homepage lives in `/modules/dashboard/ui`; `/app/page.tsx` only composes the module page.
- Category and product presentation data is in `/lib/site-data.ts`. Replaceable placeholder SVG art is in `/public/placeholders/`.
- Shared site header/footer/brand mark are in `/component`. The laptop Shop menu is a hover/focus mega menu; mobile exposes a tap-to-open category and subcategory list.
- Pages live in `/modules/about`, `/modules/contact`, and `/modules/catalog`; route files in `/app` only compose them.
- Company/product reference facts were checked against the official BDMR site. Published prices are marked with units/MOQ where supplied; quote-only items remain quote-only.

## Working agreement

1. Read this file before each implementation action and update it after that action.
2. Keep developer-facing documentation in `docs/` in sync with implementation.
3. Preserve a scalable boundary between presentational storefront sections and future commerce data.

## Activity log

- 2026-11-28: Inspected the starter app, repository instructions, and relevant local Next.js 16 App Router documentation. No implementation changes existed before this file.
- 2026-11-28: Created the maintained project memory and initial documentation index.
- 2026-11-28: User removed the generated landing page and established the modular architecture and UI rules above. Follow those rules for all subsequent implementation work.
- 2026-11-28: Rebuilt the storefront homepage to match the newly supplied mobile/desktop BDMR references within the agreed module structure. Added modular sections, category/subcategory data, temporary SVG category/product art, and updated docs. Search, account, cart, filter, newsletter, and category destinations remain presentation affordances only.
- 2026-11-28: Lint and webpack production build passed after replacing the inherited remote Geist fetch with a system sans stack. A browser screenshot attempt was skipped because the development server exited before Chrome could connect.
- 2026-11-28: Added responsive Shop navigation, About and Contact pages, stacked homepage sections, shared footer, and category/subcategory product listing routes. Updated company/product data from the official BDMR site and documented that supplier prices/order quantities require confirmation.
- 2026-11-28: Lint is clean. Initial build found a Lucide icon export mismatch in the shared footer; swapped to an available icon before the next build.
- 2026-11-28: Next.js 16 build caught a prerender-time `new Date()` in the shared footer. Removed the live year expression to keep all storefront routes statically renderable.
- 2026-11-28: Next.js 16 then identified URL params outside a Suspense boundary on category pages; wrapped the category module in a route-level fallback per the installed Cache Components guidance.
- 2026-11-28: Kept contact fields as a preview and routed submission to the official BDMR inquiry page because the company site does not publish an email endpoint. Product-card details links now land on the contact page without carrying an unused query value.
- 2026-11-28: Final `npm run lint`, webpack production build, and `git diff --check` passed. Home, About, Contact, and the six category routes are available.
