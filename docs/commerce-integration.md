# Shopify commerce service

Shopify is the single commerce engine for this application. Shopify GraphQL and normalized Shopify models stay under `modules/commerce/shopify`; this code is not designed as a swappable provider layer. Feature hooks/controllers call the Shopify integration and map returned data to feature-specific view models before passing it to `/ui` components.

## Provider boundary

- `modules/commerce/shopify/shared/storefront-service.ts` owns shared product, collection, search and cart mapping. Both browser and server call it with a `@shopify/storefront-api-client` transport, so both runtimes share the same operation and normalization logic.
- `modules/commerce/shopify/graphql/operations.ts` owns GraphQL documents parsed with `graphql`; transports print those documents into GraphQL strings for Shopify's clients. The server uses `@shopify/graphql-client` for Customer Account operations with a per-request bearer token.
- `modules/commerce/shopify/shared/types.ts` defines normalized Shopify storefront models. Feature wiring may use them; feature UI should use its own module view models instead.
- `client/api.ts` uses the Storefront client directly for public Storefront operations. Its only browser `fetch` calls are same-origin customer requests to the BFF. `client/queries.ts`, `client/mutations.ts` and `client/hooks.ts` expose TanStack options/hooks, and the shared query keys allow server-prefetched data to hydrate browser queries.
- `app/api/commerce/[...path]/route.ts` validates requests and dispatches to the server service. Customer profile, orders and addresses require a Better Auth session and a server-resolved Shopify customer token. Cart IDs remain opaque Shopify values.
- Axios is reserved for the future custom backend client and is not used by Shopify modules or handlers.

## Feature presentation boundary

- A feature controller/hook owns API and TanStack calls, cart or account behavior, loading/errors, and mapping to a feature-specific view model.
- Components under `modules/<feature>/ui` receive display-ready props and callbacks. They do not import Shopify client/query modules, TanStack Query or Better Auth clients.
- A feature entry point outside `ui/` connects the controller to the selected presentation component. A visual redesign replaces the `/ui` component while preserving feature behavior.

## TanStack SSR hydration

Use `serverCommerceQueries` from a Server Component and wrap the client subtree with `CommerceHydrationBoundary` from `modules/commerce/shopify/server/hydration.tsx`. Both server and browser query-option factories use the same keys in `lib/tanstack/query-keys.ts`, so hydrated records are reused by the matching client hooks. `getQueryClient()` creates a fresh server QueryClient per request and reuses a browser QueryClient in the client runtime.

Example pattern:

```tsx
import { serverCommerceQueries } from "@/modules/commerce/shopify/server/queries";
import { CommerceHydrationBoundary } from "@/modules/commerce/shopify/server/hydration";
import { useSuspenseCommerceProducts } from "@/modules/commerce/shopify";

// In a Server Component:
<CommerceHydrationBoundary queries={[serverCommerceQueries.products({ first: 12 })]}>
  <ProductGrid />
</CommerceHydrationBoundary>

// ProductGrid is a Client Component and calls useSuspenseCommerceProducts({ first: 12 }).
```

## Authentication and protected requests

Better Auth Generic OAuth uses the shop's `/.well-known/openid-configuration`, Customer Account API scope, and PKCE. With no database adapter, Better Auth uses signed/encrypted cookies for session and OAuth account state. Set `SHOPIFY_CUSTOMER_ACCOUNT_API_URL` to the GraphQL URL returned from the shop's `/.well-known/customer-account-api` discovery document; the app does not perform a separate runtime discovery request. Customer tokens are read by server code and never returned from `/api/commerce` routes.

The callback URL is `/api/auth/callback/shopify-customer`; configure that exact URL in Shopify Customer Account API settings. `authClient.signIn.social` starts sign-in and Better Auth manages state, callback and PKCE. The provider's access token lifetime controls reauthentication; Shopify public app clients do not necessarily return refresh tokens. Stateless sessions cannot be immediately revoked server-side, so sign-out clears the browser session and expiry ends the remaining session.

## Configuration

Copy `.env.example` to a local environment file and set `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`, `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`, `NEXT_PUBLIC_SHOPIFY_API_VERSION`, `SHOPIFY_CUSTOMER_ACCOUNT_API_URL`, the Customer Account OAuth client ID, Better Auth URL and a strong Better Auth secret. The Storefront token must be a public Storefront API access token; it is included in browser JavaScript and must never be a private token. `NEXT_PUBLIC_` values are embedded at build time by Next.js, so set them before building. Keep the Customer Account URL, OAuth client secret and Better Auth secret server-only. The Storefront API version defaults to `2026-10` and can be pinned to a Shopify supported stable version after checking its API schema.

Until credentials and store configuration are set, service requests return a safe unavailable response. Current storefront components continue to use the local display data in `lib/site-data.ts`; this service can be integrated feature-by-feature.

## Supported operations

- Storefront: product list/detail, collection list/detail, search, cart create/read/add/update/remove, and Shopify checkout URL. Server Components use the Storefront client for SSR prefetch; browser TanStack operations use the same client for public requests.
- Customer Account: signed-in profile, paginated orders, and paginated addresses.
- Failures: GraphQL messages and tokens are not exposed to browsers; requests validate cursor/page sizes and cart mutation inputs, and return safe route errors.

## References

- [Shopify Storefront API](https://shopify.dev/docs/api/storefront/latest)
- [Shopify Customer Account API](https://shopify.dev/docs/api/customer/latest)
- [Shopify API authentication overview](https://shopify.dev/docs/api/usage/authentication)
- [Better Auth Generic OAuth](https://better-auth.com/docs/plugins/generic-oauth)
- [Better Auth stateless sessions](https://better-auth.com/docs/concepts/session-management)
- [TanStack Query advanced SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)
