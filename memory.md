# BDMR Project Memory

## Current phase

Responsive storefront frontend with landing, About, Contact, Shopify-backed category and product detail routes, Shopify cart, protected customer profile and cricket journal. Shopify is the fixed commerce engine; public Storefront and protected Customer Account boundaries are established.

## Product direction

- BDMR is a Meerut-based cricket equipment brand.
- Design follows the supplied BDMR desktop and mobile references: dark navy header and hero, red actions, white catalog surface and mobile-first stacking.
- Remaining category labels, sample product data, company details and campaign copy stay in local presentation data where they are still used; commerce product links and product detail lookup use Shopify handles.
- SVG category and product artwork is temporary and replaceable.

## Technical baseline

- Next.js 16.4.6 App Router, React 19.3, Tailwind CSS 4.3.
- `app/` is for routing and route composition only; feature implementation belongs in `modules/`.
- Shared components belong in root `component/`; installed Shadcn primitives currently live in `components/ui/`.
- Shared site data belongs in `lib/site-data.ts`; developer-facing guides belong in `docs/`.
- Route pages are Server Components by default. Keep browser interactions in small client components.
- Read relevant local Next.js guidance before changing routing or framework APIs.

## Project structure and architecture rules

- `app/`: route files and route composition only.
- `modules/`: feature modules; each module owns its components, hooks, queries and feature-specific types/data.
- `component/`: reusable components shared by multiple modules.
- `components/ui/`: installed Shadcn primitives; check here before creating a new UI control.
- `lib/`: shared infrastructure and site-wide presentation data, including `site-data.ts` and TanStack setup.
- `docs/`: architecture, integration and handoff documentation maintained alongside implementation.
- Follow these existing boundaries for all new code. If a task requires changing directory structure or module ownership boundaries, ask the user before making that change.
- Each module owns its components, hooks and data. Use `component/` for genuinely shared UI.
- Prefer small reusable components and check Shadcn before creating controls.
- Use Tailwind utilities; add custom CSS only when necessary.
- Keep frontend site data in lib/site-data.ts.
- Shopify is the fixed commerce engine. Its GraphQL documents, Shopify client transports, TanStack operations and BFF live in `modules/commerce/shopify/`; do not add cross-provider adapter/registry abstractions. Public storefront and protected customer APIs stay distinct, and customer tokens stay server-side.
- Use `@shopify/storefront-api-client` for public Storefront requests in browser and server code, and `@shopify/graphql-client` for protected Customer Account requests on the server. Customer API calls stay behind the authenticated same-origin BFF. Use `graphql` to parse/print operations. Do not use `graphql-request` or Axios for Shopify. The Storefront SDK owns its underlying HTTP transport; app-authored fetch is used for same-origin customer BFF requests and server-side Shopify well-known endpoint discovery. Reserve Axios for the future custom backend client only.
- Cart operations use the same-origin Shopify BFF with encrypted HttpOnly guest cart cookies and customer metafield persistence (`bdmr.active_cart`). Cart IDs and customer access tokens stay server-side. Browser Storefront SDK requests are limited to catalog operations. Customer cart pointers are encrypted with the Better Auth secret and scoped to the Shopify customer ID.
- Public Storefront config uses `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`, `NEXT_PUBLIC_SHOPIFY_API_VERSION` and `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`; the token must be Shopify's public Storefront token. The Customer Account GraphQL endpoint is discovered from `https://{store-domain}/.well-known/customer-account-api`, cached in server memory for an hour, and does not require a separate endpoint environment variable. Customer Account access tokens are sent in the `Authorization` header without a `Bearer` prefix.
- Product/category presentation data is independent of commerce-provider identifiers.
- Homepage sections stack vertically on mobile. The desktop Shop menu uses Shadcn Navigation Menu; mobile opens a category and subcategory list.
- Contact form, search, wishlist and newsletter actions remain preview-only where not connected. Cart/profile local preview behavior is separate from the Shopify integration layer.

## Recent implementation notes

- 2026-12-13: Fixed `/account` Customer Account API requests by discovering the GraphQL endpoint from the configured store domain, caching discovery for one hour, sending customer access tokens without the `Bearer` prefix, and explicitly setting `Accept` and `Content-Type: application/json` because `@shopify/graphql-client` does not add the request content type. A Shopify 401 or missing customer now redirects the protected account route to `/`. Updated `.env.example` and commerce docs; the Customer Account endpoint no longer needs a manually configured environment variable. The Headless channel still needs `customer_read_customers` and `customer_write_customers` permissions.
- 2026-12-13: Replaced the `/account` free-text country code field with a country dropdown, saving ISO alpha-2 codes and defaulting missing country values to India (`IN`). Updated the profile handoff documentation.

## Working agreement

1. Read this file before starting any task, then update it after each implementation task/action.
2. Keep developer documentation in `docs/` current with the code.
3. Preserve the current project structure and scalable boundary between display models and commerce API payloads; ask the user before structural changes.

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
- 2026-11-30: User selected Shopify over Zoho for main and confirmed Customer Account OAuth, stateless encrypted Better Auth sessions, core storefront/customer API coverage, and server core plus same-origin BFF route consumption.
- 2026-11-30: Created Shopify/auth module directories. Initial file-write batch targeted a shared-types subfolder that had not been created; no source files were written, correcting paths to the established nested commerce module layout.
- 2026-11-30: Added normalized provider-neutral commerce models, typed Storefront/Customer API GraphQL operations, and server-only Shopify transport with Storefront and discovered Customer Account endpoints.
- 2026-11-30: Added the provider service interface and Shopify implementation for products, collections, search, cart CRUD, customer profile, orders and addresses; added typed same-origin browser API functions.
- 2026-11-30: Configured Better Auth Generic OAuth for Shopify Customer Account OIDC with PKCE and stateless encrypted cookies, added a server-only customer-token resolver, and replaced the global TanStack singleton with request-scoped SSR and shared browser clients. Added server/client query-option factories.
- 2026-11-30: Route-handler write attempt found the planned catch-all directory was missing; no route source was written. Adding the app route directory before retrying.
- 2026-11-30: Added validated same-origin commerce GET/POST routing for product, collection, search, cart, and session-protected customer profile/order/address reads.
- 2026-11-30: Added public provider-neutral browser hooks and a server-side TanStack HydrationBoundary helper; migrated local presentation crosswalk types and profile draft off Zoho-specific schemas.
- 2026-11-30: Added Shopify/BAuth environment template and replaced the Zoho integration and architecture docs with Shopify service, OAuth, BFF, and TanStack hydration guidance.
- 2026-11-30: Removed remaining Zoho transport schema and updated product/cart/profile docs and copy to provider-neutral or Shopify terminology; allowed the safe .env.example template in git.
- 2026-11-30: ESLint passed; TypeScript found generated RouteContext types stale for the newly added catch-all route, so the handler will use the explicit promised params shape supported by the local Next route-handler guide.
- 2026-11-30: Updated catch-all handler params to the documented promised params shape; TypeScript now passes.
- 2026-11-30: Aligned the cart-create client contract with route validation and pinned the default Storefront API version to Shopify's currently supported 2026-10 release; corrected remaining Zoho copy.
- 2026-11-30: ESLint and webpack build pass, including dynamic auth/commerce handlers. A concurrent standalone tsc run raced Next's .next type generation; rerunning TypeScript after build to distinguish from a code issue. Build reports the existing local Better Auth secret is shorter than its recommended minimum.
- 2026-11-30: Standalone TypeScript check passes after Next build generated route types; git diff --check also passes. Shopify auth remains unverified against a live shop because credentials are not configured.
- 2026-11-30: Updated AGENTS.md to require reading this memory before every task, following the documented app/modules/component/lib/docs structure, and asking before any structural change. Expanded this file with the project layout and current Shopify boundaries.
- 2026-11-30: `git diff --check -- AGENTS.md memory.md` passed after the instruction and memory updates.
- 2026-12-01: Added a session-aware header profile dropdown with Shopify login, account link and logout; increased desktop nav label size and narrowed the Shop menu panel. Moved the legacy/newsletter panels into the landing page's main content frame so their panel width follows the same content bounds. The requested third carousel image redesign remains pending because no image generation tool is available in this session; the image skill requires explicit user direction before using its CLI fallback.
- 2026-12-01: Updated landing-page and architecture docs for the profile menu, reduced Shop panel width and aligned legacy/newsletter panels; removed an unused header icon import.
- 2026-12-01: `git diff --check` passed for the working tree after the header and landing updates. No lint or build was run.
- 2026-12-01: Restored Legacy and Newsletter to a separate sibling section after the white catalog frame and removed their extra horizontal inset so their panels match the catalog frame's outer width. Updated landing-page documentation.
- 2026-12-01: `git diff --check` passed for the separate support-section layout change.
- 2026-12-02: Began the presentation/wiring separation by removing the local-only CartProvider before replacing it with Shopify-backed cart state and a UI-independent hook boundary.
- 2026-12-02: Added Shopify-backed cart context/actions using TanStack queries and the existing Shopify BFF, plus a cart hook and prop-driven cart/header view components. Cart IDs persist locally; cart lines/totals now come from Shopify.
- 2026-12-02: Removed the cart header's prior direct context implementation in preparation for replacing it with a presentational-only view and separate feature wrapper.
- 2026-12-02: Added presentational cart/header views and a cart-page feature composition outside `/ui`; updated route and shared header to consume feature entry points. Removed the former stateful UI components.
- 2026-12-02: Removed the product purchase panel's direct cart-context coupling before replacing it with a prop-driven UI and feature hook/controller.
- 2026-12-02: Added product purchase hook and feature composition; `ProductPurchasePanel` now takes display props/callbacks, and product add-to-cart calls Shopify through cart wiring. Missing verified Shopify variant references disable add-to-cart with a clear UI message.
- 2026-12-02: Moved Better Auth session/sign-in/sign-out handling into `modules/auth/hooks/use-profile-menu.ts`; the auth UI is now prop-driven and mounted through a feature wrapper.
- 2026-12-02: Extracted profile draft persistence into a profile hook and feature wrapper; profile form/page components now accept display data and callbacks rather than owning browser storage behavior.
- 2026-12-02: Replacing the cart module's former local line type with feature-specific view-model types so the cart view does not depend on Shopify response types.
- 2026-12-02: Added cart-local money, line and cart view-model types for the presentation boundary.
- 2026-12-02: Mapped Shopify cart responses to cart-module view models in the wiring layer; `CartView` no longer imports Shopify response types.
- 2026-12-02: Fixed empty-cart loading state when no Shopify cart ID exists and mapped cart product links back to local product slugs when a commerce crosswalk is available.
- 2026-12-02: Updated architecture, Shopify integration, and product/cart/profile docs to state Shopify is the fixed engine and feature `/ui` components consume feature-specific view models and callbacks.
- 2026-12-02: Initial ESLint pass found one exhaustive-deps warning in cart context memoization; added the missing `cartId` dependency.
- 2026-12-02: ESLint passes with no warnings. Initial Turbopack production build failed when sandbox permissions prevented a CSS worker from binding a port; checking the installed Next.js webpack build option as a verification alternative.
- 2026-12-02: Webpack build compiled, then TypeScript caught a cart-header view-model field mismatch; updated the header feature to read `totalCount` from the cart view model.
- 2026-12-02: `npx next build --webpack` passes compilation, TypeScript and static generation; Shopify discovery logged expected failures because live credentials/network were unavailable during build. ESLint and `git diff --check` pass, and UI import scan found no direct Shopify/TanStack/auth client imports.
- 2026-12-02: Cart view now renders Shopify items without a local product match as non-linked content rather than constructing a broken local product URL.
- 2026-12-02: Final verification caught an obsolete required `handle` field after the cart view-model switched to an optional local href; removed that unused field.
- 2026-12-02: Webpack production build passes compilation, TypeScript and static generation after the cart view-model fix. Better Auth discovery still logs network failures because no live Shopify OAuth discovery endpoint is reachable in this environment.
- 2026-12-02: Final ESLint and `git diff --check` pass; the UI import scan remains clear of direct commerce, TanStack, auth-client and browser-storage wiring.
- 2026-12-04: Replaced raw Shopify GraphQL POST transport with request-scoped `graphql-request` GraphQLClient instances; Storefront token headers and Customer Account bearer headers remain server-only, with no-store request caching and sanitized Shopify errors.
- 2026-12-04: Converted Shopify query/mutation documents to parsed `DocumentNode` values with `graphql`, so invalid GraphQL syntax fails during module loading instead of at request time.
- 2026-12-04: Added TanStack mutation-option factories and cache keys for Shopify cart create/add/update/remove operations; cart feature wiring now executes those mutations and continues invalidating the matching TanStack cart query.
- 2026-12-04: Updated commerce integration docs to describe parsed GraphQL documents, server-only `graphql-request`, TanStack query/mutation ownership, same-origin browser fetch and Axios reservation for future custom backend requests.
- 2026-12-04: ESLint and `git diff --check` pass. Webpack production build passes compilation, TypeScript and static generation; Better Auth discovery logs expected network failure because a live Shopify auth endpoint is unavailable in this environment.
- 2026-12-04: Runtime GraphQL document parsing confirmed all 12 operation names. The first standalone transport test attempt hit Node's strip-only TypeScript limitation for parameter properties; rerunning with the repository TypeScript transpiler in memory.
- 2026-12-04: The in-memory CommonJS transport harness also encountered Next's `server-only` import guard, which is resolved by the framework but not plain Node. Retrying the ephemeral harness with only that guard import removed in memory.
- 2026-12-04: Mocked transport verification caught GraphQL-level errors returning HTTP 200 from Shopify; the GraphQLClient wrapper now maps statuses below 400 and unauthorized responses to safe 502 errors while preserving other HTTP failures.
- 2026-12-04: Mocked transport checks pass for Storefront endpoint/version/token/no-store options, Customer Account discovery and per-request bearer auth, GraphQL error status mapping, upstream HTTP failures, and missing Storefront credentials.
- 2026-12-04: Final ESLint, webpack production build/TypeScript/static generation, and `git diff --check` pass after transport error handling changes. Live Better Auth discovery remains unavailable in the build environment.
- 2026-12-04: Confirmed no Axios dependency/import exists in Shopify modules or commerce routes; final `git diff --check` passes after the memory architecture update.
- 2026-12-05: Migrated browser and server Storefront operations to `@shopify/storefront-api-client`, with shared Shopify-specific mapping for products, collections, search and carts. Protected Customer Account operations use `@shopify/graphql-client` with a server-configured endpoint and request-scoped bearer token; removed runtime Customer API discovery fetch and uninstalled `graphql-request`.
- 2026-12-05: Exposed only public Storefront configuration through `NEXT_PUBLIC_` environment variables, retained customer reads behind the authenticated BFF, and updated architecture/integration/cart documentation.
- 2026-12-05: Mocked server and browser transport checks pass for Storefront endpoint/version/token/variables, Customer Account endpoint/bearer token, GraphQL and HTTP errors, missing configuration, and BFF routing. The unauthenticated Customer Account route returns 401. All 12 GraphQL documents parse. ESLint, TypeScript, webpack production build, `git diff --check`, and scans for `graphql-request`/Axios in Shopify modules pass; the only remaining app-authored `fetch` in the Shopify client module targets the same-origin customer BFF.
- 2026-12-11: Replaced sample catalog data on `/shop/[category]` with Shopify collection products selected by category or subcategory handle. Collection queries now return minimal product card fields and cursor `pageInfo`, request the first 100 products on the server, and append later pages through a loading-aware client control. Added Shopify-specific product cards with whole-card detail links, currency formatting and Shopify product detail pages using the first available variant for add-to-cart. Added collection and product loading skeletons, removed the listing call-to-enquire action, and updated commerce/product/architecture documentation.
- 2026-12-13: Restored Shopify product tags on catalog cards, showing up to two compact tags and a count for any additional tags. Updated the commerce handoff documentation.
- 2026-12-13: Replaced landing-page sample featured products with the first 12 products from Shopify's `featured` collection. Reused the catalog Shopify product card and added an optional yellow Featured badge; updated landing-page documentation.
- 2026-12-13: Protected `/account` with the Shopify customer session, loaded profile fields server-side, and added authenticated Customer Account mutations for names and the default address (creating it when missing). Email is read-only, form changes are no longer persisted in local storage, and partial Shopify mutation errors refresh the form and remain visible. Updated account and commerce docs.
- 2026-12-13: Made `/products/[slug]` Shopify-handle-only and removed local sample route/metadata resolution. Added a rich Shopify detail service response, cursor-loaded media gallery for image/video/external video/3D, lazy `@google/model-viewer` loading with preview fallback, swatch-aware option selection via `variantBySelectedOptions`, selected-variant pricing and availability, bundle/selling-plan purchase guards, server-sanitized rich descriptions and Shopify SEO metadata. Updated cart line links to Shopify handles, removed unused local detail components, and synchronized product/commerce/architecture documentation.
- 2026-12-13: Verified the Shopify product detail and option-resolver operations against the configured Storefront API, and live-tested product option price/availability changes, external-video playback, add-to-cart and cart-line handle links; removed the temporary cart line afterward. This store currently exposes IMAGE and EXTERNAL_VIDEO media only, so hosted VIDEO and MODEL_3D branches were not available for live exercise. ESLint, TypeScript, webpack production build and sanitizer checks pass. The build logs expected Better Auth discovery failures under the build network sandbox. A production dependency audit reports `cross-spawn` (critical) and nested `minimatch` (low) advisories through the existing `shadcn` dependency; unrelated dependency updates were left unchanged.
- 2026-12-13: Added configurable Shopify product metafield retrieval by `namespace.key` through the Storefront detail query and rendered configured values in the product information section. Metafield definitions must be exposed with Storefront `PUBLIC_READ` access. Updated commerce and product documentation.

- 2026-12-13: Implemented server-owned guest/account cart sessions, encrypted guest cookies, customer metafield cart restoration across devices, guest merge markers and compare-and-set persistence, fresh authenticated checkout handoff, inventory warning display, cart pagination and serialized UI mutations. Shopify customer metafield setup and verification are in progress.

- 2026-12-13: Fixed guest-to-account cart failure when Shopify rejects customer metafield writes. Signed-in carts now persist in customer-scoped encrypted HttpOnly cookies as a nonblocking fallback, restore after reload, and promote/merge into remote cart storage once the metafield is writable. UI distinguishes browser-only persistence from cross-device sync. Added regression coverage for rejection/recovery/account isolation and documented required `bdmr.active_cart` definition/access in docs/cart-checkout.md.

- 2026-12-13: Verification after the cart persistence fallback fix: all 14 cart/session/customer-storage regression tests pass; ESLint, webpack production build (including TypeScript), and git diff --check pass. Build-time OAuth discovery logs expected network-sandbox failures. Customer-session live verification and cross-device sync depend on the Shopify metafield being configured; guest UI CRUD and hosted checkout handoff were previously verified, with checkout stopped at the shop password gate.

- 2026-12-14: Corrected signed-in cart false sold-out warnings: Shopify cart mutation warnings no longer become product add errors/notices, cart-line availability flags no longer render unavailable state or block checkout, and Shopify checkout performs final stock validation. Removed manual cart refresh UI and account-sync/guest-merge status messages; cart fetch stays automatic on route open. Updated docs and cart regression expectations.

- 2026-12-14: Because the cart provider stays mounted across routes, `CartFeature` now invalidates the active cart query on mount. Initial load, route re-entry, tab visibility, browser back/forward and reload fetch current cart data without a manual refresh control.

- 2026-12-14: Final verification after signed-in availability/message fixes: 15 cart/session tests pass; ESLint, TypeScript, webpack production build, and `git diff --check` pass. Cart page entry invalidates the active cart query through the route-level feature mount. Build logs only the existing Better Auth discovery network failures.
- 2026-12-14: Fixed country-context mismatch between product availability and signed-in cart mutations. Storefront product/list/collection/variant operations now use Shopify `@inContext(country:)`; product routes resolve the signed-in customer's default address country server-side, while guest queries and carts use `NEXT_PUBLIC_SHOPIFY_COUNTRY_CODE` (default `IN`). Country is included in product/variant/media/collection query keys. Guest carts set and refresh the configured country, and Shopify mutation warnings are surfaced separately from hard errors. Added country-resolution, GraphQL-context and guest-cart tests; updated commerce, product/cart docs and `.env.example`.
- 2026-12-14: Verification after country-context fix: 20 cart/customer/country/Storefront service tests pass; ESLint, TypeScript, webpack production build and `git diff --check` pass. Build still logs the existing Better Auth discovery network failures from the restricted environment. Shopify Admin market/shipping/location configuration and live signed-in checkout were not accessible for verification.
- 2026-12-14: Kept Shopify OAuth sessions usable across idle periods and app instances by aligning the encrypted Better Auth cookie cache with the existing seven-day session lifetime and enabling stateless cache refresh. The client revalidates every 30 minutes, on tab focus and network reconnect. Cart requests pause during revalidation or unknown session state and retain the last verified account scope until a successful response confirms sign-out. Updated commerce integration guidance. Twenty cart regression tests, ESLint, TypeScript, webpack production build and `git diff --check` pass; build logs Shopify discovery fetch failures because the OAuth endpoint is unreachable in this environment, so live multi-instance OAuth verification remains outstanding.
- 2026-12-14: Implemented shopper-country precedence (customer default address, trusted ingress country headers, configured storefront country) across product details, option checks, cart identity and server-side add availability validation. Sign-in now combines matching guest/account cart lines by variant, selling plan and customer-facing attributes, summing quantities with retry-safe internal receipts. Cart entry avoids duplicate initial fetches, retains cached lines during refresh, and uses cold-load skeletons. Updated cart/product/commerce docs and added regressions for country resolution, unavailable adds, merge retries, distinct attributes/plans, and raw Shopify cart price values. All 29 targeted tests, ESLint, TypeScript, webpack production build and `git diff --check` pass. The build logs the existing Better Auth discovery fetch failures because external Shopify discovery is unavailable in this environment. Shopify Admin price and market settings require manual review if the screenshot amount is not intended.
