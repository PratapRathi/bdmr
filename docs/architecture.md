# Frontend architecture

## Project boundaries

- `app/` contains route files, route composition and same-origin route handlers.
- Feature implementation lives in `modules/`, grouped by dashboard, catalog, product, cart, profile, commerce, auth, about, contact and blog.
- Shared brand, header and footer components live in `component/`; Shadcn primitives live in `components/ui/`.
- Local presentation content remains in `lib/site-data.ts` and is independent of commerce transport models.
- `modules/commerce/shopify` is the Shopify provider implementation. Its normalized types and `CommerceService` interface are the planned portability boundary for another client/provider.
- `modules/auth` owns Better Auth server configuration, client helpers, the header profile menu and Shopify customer-token resolution. Shopify credentials and customer tokens stay server-side.
- `lib/tanstack` owns the app QueryClient provider and query-key roots. Commerce queries are under the commerce module.

## Route map

| Route | Feature |
| --- | --- |
| `/` | modules/dashboard |
| `/about`, `/contact` | modules/about, modules/contact |
| `/shop/[category]` | modules/catalog |
| `/products/[slug]` | modules/product |
| `/cart` | modules/cart |
| `/account` | modules/profile |
| `/blog`, `/blog/[slug]` | modules/blog |
| `/api/auth/[...all]` | Better Auth handler |
| `/api/commerce/[...path]` | Shopify BFF routes; customer resources require a valid session |

Use the TanStack `CommerceHydrationBoundary` from a Server Component to prefetch through the server provider and hydrate the matching client query hooks. Server QueryClients are request-scoped; browser query state is shared by the root provider.

## UI conventions

Prefer small feature components and reuse installed Shadcn components before creating controls. Keep styles in Tailwind utilities. API access goes through provider modules or route handlers, never directly from page components. The current storefront remains on local presentation data until the Shopify environment is configured and UI migration is explicitly performed.
