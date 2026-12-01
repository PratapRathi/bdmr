# Shopify commerce service

The Shopify implementation is a replaceable provider behind a provider-neutral commerce interface. React feature modules consume normalized product, collection, cart and customer models; Shopify GraphQL transport details stay under `modules/commerce/shopify`.

## Provider boundary

- `modules/commerce/shopify/server/service.ts` implements the commerce service interface using Shopify Storefront API and Customer Account API GraphQL operations.
- `modules/commerce/shopify/graphql/operations.ts` owns the GraphQL documents. `server/client.ts` owns endpoint selection, headers, transport errors and Shopify API versioning.
- `modules/commerce/shopify/shared/types.ts` defines normalized storefront models. `CommerceService` is the seam for another provider; UI modules should depend on those models rather than Shopify response shapes.
- `client/api.ts` calls same-origin route handlers. `client/queries.ts` and `client/hooks.ts` expose TanStack query options and React hooks. The public export surface is `modules/commerce/shopify/index.ts`.
- `app/api/commerce/[...path]/route.ts` validates public request input and dispatches to the service. Customer profile, orders and addresses require a valid Better Auth session and a server-resolved Shopify customer token. Cart IDs remain opaque Shopify values.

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

Better Auth Generic OAuth uses the shop's `/.well-known/openid-configuration`, Customer Account API scope, and PKCE. With no database adapter, Better Auth uses signed/encrypted cookies for session and OAuth account state. Shopify Customer Account API's own `/.well-known/customer-account-api` discovery document supplies its GraphQL endpoint. Customer tokens are read by server code and never returned from `/api/commerce` routes.

The callback URL is `/api/auth/callback/shopify-customer`; configure that exact URL in Shopify Customer Account API settings. `authClient.signIn.social` starts sign-in and Better Auth manages state, callback and PKCE. The provider's access token lifetime controls reauthentication; Shopify public app clients do not necessarily return refresh tokens. Stateless sessions cannot be immediately revoked server-side, so sign-out clears the browser session and expiry ends the remaining session.

## Configuration

Copy `.env.example` to a local environment file and set the Shopify store domain, Storefront access token, Customer Account OAuth client ID, Better Auth URL and a strong Better Auth secret. Keep any OAuth client secret server-only. `SHOPIFY_API_VERSION` defaults to `2026-10`, the current stable version, and can be pinned to another Shopify supported stable version after checking its API schema.

Until credentials and store configuration are set, service requests return a safe unavailable response. Current storefront components continue to use the local display data in `lib/site-data.ts`; this service can be integrated feature-by-feature.

## Supported operations

- Storefront: product list/detail, collection list/detail, search, cart create/read/add/update/remove, and Shopify checkout URL.
- Customer Account: signed-in profile, paginated orders, and paginated addresses.
- Failures: GraphQL messages and tokens are not exposed to browsers; requests validate cursor/page sizes and cart mutation inputs, and return safe route errors.

## References

- [Shopify Storefront API](https://shopify.dev/docs/api/storefront/latest)
- [Shopify Customer Account API](https://shopify.dev/docs/api/customer/latest)
- [Shopify API authentication overview](https://shopify.dev/docs/api/usage/authentication)
- [Better Auth Generic OAuth](https://better-auth.com/docs/plugins/generic-oauth)
- [Better Auth stateless sessions](https://better-auth.com/docs/concepts/session-management)
- [TanStack Query advanced SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)
