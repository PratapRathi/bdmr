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

The server-side Storefront service has a rich `getProductDetail(handle)` response separate from the list-card model. It returns SEO fields, sanitized rich description input, product options and swatches, Shopify's initial variant (`selectedOrFirstAvailableVariant`), and cursor-paginated media. Shopify returns the first available variant, or the first variant when none are available; the purchase UI still checks availability before enabling the cart action. The gallery supports images, Shopify-hosted video, external video and Shopify 3D models. It requests more media by cursor when needed; the model-viewer package is loaded only when a 3D item is selected, and unsupported or failed models use the Shopify preview image.

Option controls use Shopify swatches when present and resolve combinations with `variantBySelectedOptions`; the route does not load a capped variants list. The selected variant drives price, compare-at price, SKU, availability, image and the merchandise ID sent to the Shopify cart. Variant resolution, unavailable combinations and sold-out variants disable add-to-cart. Exact inventory counts are not shown. Products that require a selling plan or bundle components show product information but cannot be purchased on this page.

Shopify SEO title and description are used for metadata, with product values as fallbacks. Shopify HTML descriptions are sanitized on the server before rendering.

## Shopify cart

`CartProvider` in `modules/cart/context` is mounted from the root layout. It persists the Shopify cart ID under `bdmr-shopify-cart-id-v1`, reads and mutates public Storefront cart data with the Shopify Storefront client, and exposes add, quantity, removal and checkout actions through `modules/cart/hooks/use-cart.ts`. The cart UI receives `CartViewModel` data and callbacks; Shopify response mapping stays in cart wiring.

The remaining local presentation catalog is not used to resolve product detail routes or cart line links. Never treat a local presentation product ID as a Shopify handle or variant ID.

## Shopify customer profile

The `/account` Server Component requires a valid Better Auth Shopify customer session and redirects unauthenticated visitors to `/`. It reads the signed-in customer's profile through the server-only Customer Account service and passes profile fields to the client editor; customer access tokens never enter browser props or storage.

The profile form updates the customer's first and last names and their default delivery address through the protected same-origin commerce API. Address updates preserve Shopify's address ID, and customers without a default address get one created as default. The country is selected from ISO 3166-1 alpha-2 countries and is saved to Shopify as its two-letter code; India (`IN`) is selected when the customer has no country saved. Email is displayed read-only because the Customer Account API does not expose an email update mutation. Edits are not stored in local storage.

The Shopify Headless channel must grant `customer_read_customers` and `customer_write_customers` for profile reads and updates.

## Presentation and wiring

Feature views live under each module's `ui/` directory and receive view models plus callbacks. Hooks/controllers and feature entry points live outside `ui/`; they own Shopify requests, TanStack mutations, local preview persistence and auth/session behavior. Shopify remains the fixed engine, so no cross-provider adapter registry is used.

## Shared mobile menu

`BottomNavigation` is mounted once in `app/layout.tsx`, so every page shows Home, Categories, Offers, Blog and Account on small screens. Home-section links target IDs in the landing page.
