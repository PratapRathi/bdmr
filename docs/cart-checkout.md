# Cart and checkout

## Shopify setup for cross-device persistence

In Shopify Admin → Settings → Custom data / Metafields and metaobjects → Customers, create a definition:

- Name: BDMR active cart
- Namespace and key: `bdmr.active_cart`
- Type: Single line text (one value, not a list)
- Customer Account API access: Read and write (`READ_WRITE`)
- Storefront API access: Disabled (`NONE`)

The Headless channel needs `customer_read_customers` and `customer_write_customers`. Optional environment overrides are `SHOPIFY_CUSTOMER_CART_NAMESPACE` and `SHOPIFY_CUSTOMER_CART_KEY`. The application stores an encrypted cart reference and merge receipts in this field, not product or payment data. Preserve `BETTER_AUTH_SECRET` across deployments: changing it invalidates existing encrypted cart references. Do not edit saved field values manually.

Shopify rejects writes when the definition/type/access is unsuitable. That rejection must not block shopping: the BFF saves the account cart in a customer-scoped encrypted HttpOnly cookie so shopping and checkout continue. Guest items still merge, and checkout still uses the signed-in customer's buyer identity. The server logs only the field identifier and Shopify error codes, without tokens or cart IDs. Cross-device sync becomes available after configuration is corrected; a browser cart is promoted automatically, or merged into an existing remote cart.

Sources: [metafield permissions](https://shopify.dev/docs/apps/build/metafields#customer-accounts-permissions), [Customer Account metafieldsSet](https://shopify.dev/docs/api/customer/latest/mutations/metafieldsSet).

## Lifecycle and boundaries

- `POST /api/commerce/cart` supports `load`, `add`, `update`, `remove`, and `checkout`. Each request validates origin, content type, quantity, and the expected session scope. Clients cannot select arbitrary account cart IDs.
- Guests use `bdmr-guest-cart-v2`, an encrypted HttpOnly cookie. Existing anonymous `bdmr-shopify-cart-id-v1` values migrate once from local storage. Customer carts are never imported as legacy guest carts.
- Sign-in restores the saved customer cart, refreshes buyer identity with the server-held Customer Account token and profile country/email, and copies guest lines into it. A separate account cart ensures stale guest cookies cannot expose later customer purchases.
- Compare-and-set protects cart-pointer creation across devices. On sign-in, matching merchandise, selling plan and customer-facing line attributes are consolidated into one line with summed quantities. Internal receipt markers make interrupted merge retries idempotent and are removed from browser responses; customer-facing attributes remain intact.
- Signed-in fallback cookies are customer-scoped, encrypted, HttpOnly and retained for 30 days. They are ignored without a matching authenticated Shopify customer. Logout starts an independent guest cart.
- Shopper country resolves from the customer's default address, then a trusted deployment header (`x-vercel-ip-country`, `cf-ipcountry` or `cloudfront-viewer-country`), then `NEXT_PUBLIC_SHOPIFY_COUNTRY_CODE` (defaults to `IN`). The trusted ingress must overwrite these headers; the current ngrok setup falls back to the configured country if it supplies none. Product details, option selection, cart identity and server-side add checks use that same country with Storefront `@inContext(country:)`. Keep the public country configured before building because Next.js embeds `NEXT_PUBLIC_` values. Shopify's `availableForSale` can include local-pickup-only inventory; checkout validates postal-code delivery. If a product is unavailable for the intended market, confirm its catalog publication, online-fulfillment location inventory and shipping profile in Shopify Admin.
- The cart query starts automatically and fetches current data on cart-page entry. The page skips a route-triggered invalidation when the initial request is already running, shows skeletons only on a cold load, and keeps cached lines visible during a background refresh with a subtle status. `Updating cart…` is reserved for mutations. Shopify cart warnings remain visible without being treated as product-page availability; the server checks the selected variant in the resolved country before adding it. Shopify checkout performs final stock, postal delivery, shipping, discount, tax and payment validation.
- Cart prices use Shopify's decimal `amount` and `currencyCode` values directly. Compare the selected variant's price and cart line `amountPerQuantity` in the same country context. If Shopify returns the screenshot's ₹92,86,100.00 for both, review and correct that variant's price in Shopify Admin; the storefront does not rescale the amount.
- Checkout refreshes the buyer token and retrieves a fresh URL. Auth refresh cookies are forwarded to the browser. When Shopify reports a cart missing or expired, including while loading another page of lines, the app clears the stale guest reference or replaces the account reference with an empty cart. The cart page then shows its normal empty state without an expiry warning. Transient network/service errors preserve cart references and remain visible. Returning from checkout triggers a fresh cart load, and the app never treats a redirect alone as proof of payment.
- Catalog requests remain public SDK calls. Cart SDK calls run on the server with automatic mutation retries disabled. Configure server-only `SHOPIFY_STOREFRONT_PRIVATE_ACCESS_TOKEN` for production and ensure the trusted ingress overwrites `x-forwarded-for` or `x-real-ip`; validated buyer IPs are forwarded to Shopify per request. Public Storefront credentials remain the development fallback.

See [Shopify checkout authentication](https://shopify.dev/docs/storefronts/headless/building-with-the-customer-account-api/checkout-authentication) and [server-side Storefront requests](https://shopify.dev/docs/api/storefront/latest#make-server-side-requests-with-a-private-access-token).

## Verification

Run `node --test modules/commerce/shopify/server/cart-session.test.mjs modules/commerce/shopify/server/customer-cart.test.mjs modules/commerce/shopify/server/shopper-context.test.mjs modules/commerce/shopify/shared/storefront-service.test.mjs`, `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack`.

Regression coverage includes guest CRUD and country context, signed-in and guest country resolution, unavailable-variant rejection before cart mutation, stale/expired carts, matching-line consolidation and merge retries, distinct selling plans/attributes, competing cart-pointer writes, cross-device restoration, logout/account isolation, fresh checkout identity, cart amount preservation, checkout availability delegation, rejected metafield writes, browser fallback restoration, and promotion after Shopify setup.

Live guest add, quantity update, reload persistence, removal and checkout handoff were exercised on 2026-12-13. Shopify's store password page prevented payment-page validation; no order was placed. Signed-in cross-device persistence still needs validation against the configured customer metafield. OAuth testing must use the active origin configured in `BETTER_AUTH_URL`/`NEXT_PUBLIC_APP_URL` and Shopify's callback allowlist; the configured ngrok URL was offline during the initial check.
