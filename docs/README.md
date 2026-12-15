# BDMR Storefront Documentation

Developer handoff for the modular, responsive frontend and its decoupled Shopify commerce boundary.

## Current scope

The frontend includes the landing page with Shopify product search suggestions, company/contact pages, Shopify-backed category and handle-only product pages, a Shopify cart, protected customer profile and order history pages, and the cricket journal. Shopify Storefront and Customer Account service modules, TanStack SSR hydration helpers, and Better Auth customer OAuth are configured. Store credentials are not included in the repository.

## Documentation map

- `architecture.md` — project boundaries, routes and shared UI conventions.
- `landing-page.md` — landing sections, image assets and responsive behavior.
- `blog.md` — article data, routes and content editing.
- `product-cart-profile.md` — current product, Shopify cart and profile modules.
- `commerce-integration.md` — Shopify service, APIs, auth, configuration and hydration patterns.

- `cart-checkout.md` — guest/account cart lifecycle, Shopify persistence setup, checkout and regression checks.
