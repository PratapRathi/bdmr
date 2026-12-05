# Product, cart and account modules

## Routes and ownership

| Route | Module | Purpose |
| --- | --- | --- |
| `/products/[slug]` | `modules/product` | Product details, category trail, Shopify-backed add-to-cart control and related items |
| `/cart` | `modules/cart` | Shopify cart lines, totals, quantity edits, removal and checkout |
| `/account` | `modules/profile` | Browser-persisted contact and delivery profile draft |

Route files in `app/` stay small. Route data and user interactions live in the matching module.

## Product details

Product detail pages are generated from `storeProducts` in `lib/site-data.ts`. Add product display copy, image, category and description there. Optional `commerceIds` are opaque references to verified provider product, variant and category identifiers. Current placeholder artwork can be replaced by product photography without changing the page module.

The product details view receives its purchase panel as a composed feature. The purchase hook requires a verified `commerceIds.variantId`; products without this mapping are not addable until the Shopify product crosswalk is filled. The purchase UI itself receives only display state and callbacks.

## Shopify cart

`CartProvider` in `modules/cart/context` is mounted from the root layout. It persists the Shopify cart ID under `bdmr-shopify-cart-id-v1`, reads and mutates public Storefront cart data with the Shopify Storefront client, and exposes add, quantity, removal and checkout actions through `modules/cart/hooks/use-cart.ts`. The cart UI receives `CartViewModel` data and callbacks; Shopify response mapping stays in cart wiring.

The current local product catalog has no verified Shopify variant references, so its add buttons remain unavailable until these IDs are supplied. Never treat a local presentation product ID as a Shopify variant ID.

## Account preview

`useProfileDraft` in `modules/profile/hooks` persists the current editable preview under `bdmr-profile-draft-v1`; `ProfileEditor` receives the draft and callbacks as props. The Shopify Customer Account API and Better Auth integration are available separately; customer profile write operations are not implemented yet.

## Presentation and wiring

Feature views live under each module's `ui/` directory and receive view models plus callbacks. Hooks/controllers and feature entry points live outside `ui/`; they own Shopify requests, TanStack mutations, local preview persistence and auth/session behavior. Shopify remains the fixed engine, so no cross-provider adapter registry is used.

## Shared mobile menu

`BottomNavigation` is mounted once in `app/layout.tsx`, so every page shows Home, Categories, Offers, Blog and Account on small screens. Home-section links target IDs in the landing page.
