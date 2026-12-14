# Frontend architecture

## Project boundaries

- `app/` contains route files, route composition and same-origin route handlers.
- Feature implementation lives in `modules/`, grouped by dashboard, catalog, product, cart, profile, commerce, auth, about, contact and blog. Each feature keeps presentation under `ui/` and behavior in hooks/controllers or feature entry points outside `ui/`.
- Shared brand, header and footer components live in `component/`; Shadcn primitives live in `components/ui/`.
- Local presentation content remains in `lib/site-data.ts` and is independent of commerce transport models.
- `modules/commerce/shopify` is the single Shopify integration, including Shopify types, Storefront and Customer Account GraphQL transports, BFF client and TanStack query helpers. Catalog operations use Shopify's Storefront client in either runtime. Cart sessions and protected Customer Account operations stay server-side behind the BFF; the browser receives cart display data and a fresh checkout URL only when requested.
- `modules/auth` owns Better Auth server configuration, client helpers, session hooks, profile-menu behavior and Shopify customer-token resolution. UI receives session state and callbacks; Shopify credentials and customer tokens stay server-side.
- `lib/tanstack` owns the app QueryClient provider and query-key roots. Commerce queries are under the commerce module.

## Route map

| Route | Feature |
| --- | --- |
| `/` | modules/dashboard |
| `/about`, `/contact` | modules/about, modules/contact |
| `/shop/[category]` | modules/catalog; Shopify collection products, with subcategory selection in `?subcategory={handle}` |
| `/products/[slug]` | modules/product; Shopify product handle only, not found for unmatched handles |
| `/cart` | modules/cart |
| `/account` | modules/profile |
| `/blog`, `/blog/[slug]` | modules/blog |
| `/api/auth/[...all]` | Better Auth handler |
| `/api/commerce/[...path]` | Shopify BFF routes; customer resources require a valid session |

Use the TanStack `CommerceHydrationBoundary` from a Server Component to prefetch through the server provider and hydrate the matching client query hooks. Server QueryClients are request-scoped; browser query state is shared by the root provider.

## UI conventions

Prefer small feature components and reuse installed Shadcn components before creating controls. Keep styles in Tailwind utilities. UI components receive module-specific view models and callbacks; hooks/controllers own TanStack, Shopify API and auth interactions. Feature entry points compose the wiring with the selected UI. Routes remain focused on route data and feature composition.
