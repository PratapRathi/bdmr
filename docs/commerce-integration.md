# Shopify commerce service

Shopify is the single commerce engine for this application. Shopify GraphQL and normalized Shopify models stay under `modules/commerce/shopify`; this code is not designed as a swappable provider layer. Feature hooks/controllers call the Shopify integration and map returned data to feature-specific view models before passing it to `/ui` components.

## Provider boundary

- `modules/commerce/shopify/shared/storefront-service.ts` owns shared product, collection, search and cart mapping. Both browser and server call it with a `@shopify/storefront-api-client` transport, so both runtimes share the same operation and normalization logic.
- `modules/commerce/shopify/graphql/operations.ts` owns GraphQL documents parsed with `graphql`; transports print those documents into GraphQL strings for Shopify's clients. The server uses `@shopify/graphql-client` for Customer Account operations, explicitly sends JSON content headers, and sends the customer's access token in `Authorization` without a `Bearer` prefix.
- `modules/commerce/shopify/shared/types.ts` defines normalized Shopify storefront models. Feature wiring may use them; feature UI should use its own module view models instead.
- `client/api.ts` uses the Storefront client directly for public Storefront operations. Browser `fetch` calls are same-origin customer and cart requests to the BFF. Cart IDs and buyer credentials stay on the server. `client/queries.ts`, `client/mutations.ts` and `client/hooks.ts` expose TanStack options/hooks, and the shared query keys allow server-prefetched data to hydrate browser queries.
- `app/api/commerce/[...path]/route.ts` validates requests and dispatches to the server service. Customer profile, orders and addresses require a Better Auth session and a server-resolved Shopify customer token. Profile updates for customer names and the default address use the same authenticated route; tokens remain server-side. Cart routing delegates to `server/cart-route.ts`; encrypted guest/customer cookies and customer metafield persistence are described in [cart setup](cart-checkout.md).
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

Better Auth Generic OAuth uses the shop's `/.well-known/openid-configuration`, Customer Account API scope, and PKCE. With no database adapter, Better Auth uses signed/encrypted cookies for session and OAuth account state. The seven-day session cookie cache uses JWE and `refreshCache` so DB-less sessions continue to work across app instances that share the same `BETTER_AUTH_SECRET`; every instance must use that same secret. The browser revalidates sessions every 30 minutes, when a tab returns to focus, and when network connectivity returns. Cart requests pause during revalidation and on an unknown session state, retaining the last verified scope; a successful session response with no user is required before switching to the guest cart. Session lifetime remains seven days; an already expired session requires Shopify OAuth again. The server discovers the Customer Account GraphQL endpoint from `https://{store-domain}/.well-known/customer-account-api` and refreshes the in-memory endpoint cache hourly. Customer access tokens stay server-side and are sent in Shopify's `Authorization` header without a `Bearer` prefix; they are never returned from `/api/commerce` routes. The `/account` route redirects to `/` when the session is missing or Shopify rejects its customer token.

The callback URL is `/api/auth/callback/shopify-customer`; configure that exact URL in Shopify Customer Account API settings. `authClient.signIn.social` starts sign-in and Better Auth manages state, callback and PKCE. The provider's access token lifetime controls reauthentication; Shopify public app clients do not necessarily return refresh tokens. Stateless sessions cannot be immediately revoked server-side, so sign-out clears the browser session and expiry ends the remaining session.

## Configuration

Copy `.env.example` to a local environment file and set `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`, `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`, `NEXT_PUBLIC_SHOPIFY_API_VERSION`, `NEXT_PUBLIC_SHOPIFY_COUNTRY_CODE`, the Customer Account OAuth client ID, Better Auth URL and a strong Better Auth secret. `NEXT_PUBLIC_SHOPIFY_COUNTRY_CODE` is the storefront fallback ISO 3166-1 alpha-2 market code and defaults to `IN`. Product and cart context resolves from the signed-in customer's default address, then a trusted ingress country header, then this configured fallback. The ingress must overwrite trusted country headers; unsupported or missing headers fall back safely. The Storefront token must be a public Storefront API access token; it is included in browser JavaScript and must never be a private token. `NEXT_PUBLIC_` values are embedded at build time by Next.js, so set them before building. Keep the OAuth client secret and Better Auth secret server-only. Customer Account endpoint discovery uses the store domain and needs no separate endpoint variable. The Storefront API version defaults to `2026-10` and can be pinned to a Shopify supported stable version after checking its API schema.

Until credentials and store configuration are set, service requests return a safe unavailable response. The landing page and existing preview features still use local display data in `lib/site-data.ts`; category, subcategory and Shopify product detail routes use live Storefront data.

The `/shop/[category]` catalog is now backed by Shopify collections. The route resolves category and subcategory handles from the cached main menu, requests the first 100 collection products on the server, and passes cursor metadata to a client-side Load more control. Collection product cards show the product's first two tags (and a count for any remaining tags), title, maximum variant price, and featured image; additional pages request the next Shopify cursor through the shared Storefront client. Invalid menu handles and missing collections return not found.

The `/products/[slug]` route resolves every slug as a Shopify handle. It has no local sample-product fallback or static sample IDs, and unmatched handles return not found. `getProductDetail(handle, countryCode)` is request-cached by both handle and country and returns a rich detail model separate from list-card responses. It includes SEO fields, sanitized-description input, options and swatches, configured product metafields, the first available variant, and media with cursor metadata. Product and option-resolution queries use Shopify's `@inContext(country:)`; add requests are checked again by the cart server route in that same country. Additional media pages use the same country context and append to the gallery.

The shared header searches Shopify products through a debounced suggestion dropdown. It requests up to five matches after two characters from the same-origin `/api/commerce/search` route, which resolves the signed-in customer's delivery country or the configured shopper fallback on the server. Desktop suggestions appear below the search field; mobile opens the same suggestions in a full-screen dialog directly beneath the input. Suggestions show the starting price when variant prices differ. Choosing a suggestion opens its Shopify product handle. Search does not expose customer tokens or add a separate results route.

The product experience renders Shopify image, hosted video, external video and 3D media. The Google model-viewer package is dynamically imported when a 3D item is selected; unsupported sources and viewer load failures fall back to the Shopify preview image. Shopify's `selectedOrFirstAvailableVariant` provides the initial choice (first available, or the first variant if none are available), while options resolve through `variantBySelectedOptions`; the storefront does not fetch a fixed-size variants list. The selected variant drives displayed price, compare-at price, SKU, availability, variant image and cart merchandise ID. Selling-plan products and variants that require bundle components remain viewable but cannot be added through this standard retail flow. Exact inventory counts are not displayed.

Product cards and cart lines link with Shopify product handles. Shopify rich description HTML is sanitized server-side before rendering, and Shopify SEO fields populate page metadata with product title and description fallbacks. Configure product metafield identifiers in `NEXT_PUBLIC_SHOPIFY_PRODUCT_METAFIELD_IDENTIFIERS` as comma-separated `namespace.key` values. Shopify's Storefront API requires identifiers for metafield reads, and each definition must have Storefront access set to `PUBLIC_READ`; only configured, storefront-visible metafields are rendered on product details. See [Shopify's Storefront metafield guide](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/metafields).

## Supported operations

- Storefront: product list/detail, handle-based rich product details, option-based variant resolution, cursor-paginated product media and collection products, collections, search, cart create/read/add/update/remove, and Shopify checkout URL. Server Components use the Storefront client for initial product and collection pages; browser Storefront operations use the same client for variant resolution and subsequent collection/media pages.
- Customer Account: customer cart metafield read/write with compare-and-set, signed-in profile read/update, default address create/update, paginated order history, full order details, and paginated addresses. The Headless channel must grant `customer_read_customers`, `customer_write_customers`, and `customer_read_orders` for the corresponding data. `customer-account-api:full` enables API calls but does not grant these data permissions by itself. Order data also falls under Shopify's protected customer data requirements. See [Customer Account API access scopes](https://shopify.dev/docs/api/usage/access-scopes).
- Failures: GraphQL messages and tokens are not exposed to browsers; requests validate cursor/page sizes and cart mutation inputs, and return safe route errors.

## References

- [Shopify Storefront API](https://shopify.dev/docs/api/storefront/latest)
- [Shopify Customer Account API](https://shopify.dev/docs/api/customer/latest)
- [Shopify API authentication overview](https://shopify.dev/docs/api/usage/authentication)
- [Better Auth Generic OAuth](https://better-auth.com/docs/plugins/generic-oauth)
- [Better Auth stateless sessions](https://better-auth.com/docs/concepts/session-management)
- [TanStack Query advanced SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)
