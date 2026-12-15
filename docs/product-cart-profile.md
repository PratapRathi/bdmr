# Product, cart and account modules

## Routes and ownership

| Route | Module | Purpose |
| --- | --- | --- |
| `/products/[slug]` | `modules/product` | Shopify product detail by handle, media gallery, variant selection and add-to-cart |
| `/cart` | `modules/cart` | Shopify cart lines, totals, quantity edits, removal and checkout |
| `/account` | `modules/profile` | Protected Shopify customer contact and default delivery profile |

Route files in `app/` stay small. Route data and user interactions live in the matching module.

## Product details

Every `/products/[slug]` value is treated as a Shopify product handle. The route has no local sample-product branch or static sample IDs; an unknown handle, including an old sample slug, returns not found. Catalog and featured cards use Shopify handles, and cart lines link to their Shopify product handles.

The server-side Storefront service has a rich `getProductDetail(handle, countryCode)` response separate from the list-card model. It returns SEO fields, sanitized rich description input, product options and swatches, configured product metafields, Shopify's initial variant (`selectedOrFirstAvailableVariant`), and cursor-paginated media. Product details and selected-variant availability use the resolved country: the signed-in customer's default address, then a trusted deployment country header, then `NEXT_PUBLIC_SHOPIFY_COUNTRY_CODE` for guests and profiles without an address. The cart uses the same precedence and the server checks availability again before adding. The purchase UI blocks unavailable variants and asks customers to update their Profile location. Shopify returns the first available variant, or the first variant when none are available; the gallery supports images, Shopify-hosted video, external video and Shopify 3D models. It requests more media by cursor when needed; the model-viewer package is loaded only when a 3D item is selected, and unsupported or failed models use the Shopify preview image.

Option controls use Shopify swatches when present and resolve combinations with `variantBySelectedOptions`; the route does not load a capped variants list. The selected variant drives price, compare-at price, SKU, availability, image and the merchandise ID sent to the Shopify cart. Shopify's synthetic single `Title / Default Title` option is hidden with its SKU and variant status, while price and purchase availability messaging remain visible. Products with meaningful options retain their selectors and variant details. Variant resolution, unavailable combinations and sold-out variants disable add-to-cart. Exact inventory counts are not shown. Products that require a selling plan or bundle components show product information but cannot be purchased on this page.

Shopify SEO title and description are used for metadata, with product values as fallbacks. Shopify HTML descriptions are sanitized on the server before rendering. Product metafield identifiers are configured using `NEXT_PUBLIC_SHOPIFY_PRODUCT_METAFIELD_IDENTIFIERS` as a comma-separated list of `namespace.key` values; each metafield definition must grant Storefront API `PUBLIC_READ` access.

## Shopify cart

`CartProvider` in `modules/cart/context` is mounted from the root layout. All cart operations use the same-origin cart BFF. Guest IDs are encrypted in HttpOnly cookies; signed-in carts are linked to the customer with `cartBuyerIdentityUpdate` and persisted in a customer metafield. On login, lines with the same variant, selling plan and customer-facing attributes are combined and their quantities summed. Logout never reuses the account cart as a guest cart. Legacy local-storage guest carts migrate automatically.

The UI handles quantity edits/removal, loading/errors and fresh Shopify checkout URLs. Cold loads show skeletons; cached lines remain visible during a background refresh, and a route entry skips a redundant refresh when the initial query is already running. The page also refreshes when a tab becomes visible or returns from checkout. Mutations are serialized within the browser and with Web Locks across tabs where supported. Cart reads paginate all lines. Redirecting does not clear an unpaid cart. Shopify cart warnings are shown as warnings and do not become product availability failures. Shopify checkout remains the final postal-delivery and inventory check.

If Shopify rejects customer metafield writes, an encrypted cookie scoped to that customer preserves the account cart on the current browser. Guest merging and authenticated checkout remain usable, and the next successful metafield write promotes this cart to cross-device storage. See [cart setup and verification](cart-checkout.md).

The remaining local presentation catalog is not used to resolve product detail routes or cart line links. Never treat a local presentation product ID as a Shopify handle or variant ID.

## Shopify customer profile

The `/account` Server Component requires a valid Better Auth Shopify customer session and redirects unauthenticated visitors to `/`. It reads the signed-in customer's profile through the server-only Customer Account service and passes profile fields to the client editor; customer access tokens never enter browser props or storage.

The profile form updates the customer's first and last names and their default delivery address through the protected same-origin commerce API. Address updates preserve Shopify's address ID, and customers without a default address get one created as default. The country is selected from ISO 3166-1 alpha-2 countries and is saved to Shopify as its two-letter code; India (`IN`) is selected when the customer has no country saved. Email is displayed read-only because the Customer Account API does not expose an email update mutation. Edits are not stored in local storage.

The `/account/orders` page lists the signed-in customer's latest Shopify orders and loads older orders by cursor. Each order has a detail page at `/account/orders/[id]` with purchased items, pricing, saved shipping address, payment and fulfillment status, and carrier tracking details when Shopify provides them. Shopify order IDs are encoded into route-safe segments and decoded and validated on the server. The Customer Account API returns an order only when the signed-in customer can access it. The profile page and account menu link to order history.

The Shopify Headless channel must grant `customer_read_customers` and `customer_write_customers` for profile reads and updates, plus `customer_read_orders` for order history and detail queries. Shopify's protected customer data requirements also apply to order and address details. The order pages are read-only.

## Presentation and wiring

Feature views live under each module's `ui/` directory and receive view models plus callbacks. Hooks/controllers and feature entry points live outside `ui/`; they own Shopify requests, TanStack mutations, local preview persistence and auth/session behavior. Shopify remains the fixed engine, so no cross-provider adapter registry is used.

## Shared mobile menu

`BottomNavigation` is mounted once in `app/layout.tsx`, so every page shows Home, Categories, Offers, Blog and Account on small screens. Home-section links target IDs in the landing page.
