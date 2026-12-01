# BDMR Storefront Documentation

Developer handoff for the modular, responsive frontend and its decoupled Shopify commerce boundary.

## Current scope

The frontend includes the landing page, company/contact pages, catalog and product pages, local cart/profile previews, and the cricket journal. Shopify Storefront and Customer Account service modules, TanStack SSR hydration helpers, and Better Auth customer OAuth are configured as an integration layer. Store credentials are not included; visible pages continue to use local presentation data until Shopify is connected.

## Documentation map

- `architecture.md` — project boundaries, routes and shared UI conventions.
- `landing-page.md` — landing sections, image assets and responsive behavior.
- `blog.md` — article data, routes and content editing.
- `product-cart-profile.md` — current product, local cart and profile modules.
- `commerce-integration.md` — Shopify service, APIs, auth, configuration and hydration patterns.
