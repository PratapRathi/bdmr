# Product, cart and account modules

## Routes and ownership

| Route | Module | Purpose |
| --- | --- | --- |
| `/products/[slug]` | `modules/product` | Product details, category trail, local add-to-cart control and related items |
| `/cart` | `modules/cart` | Browser-persisted product quantities and indicative subtotal |
| `/account` | `modules/profile` | Browser-persisted contact and delivery profile draft |

Route files in `app/` stay small. Route data and user interactions live in the matching module.

## Product details

Product detail pages are generated from `storeProducts` in `lib/site-data.ts`. Add product display copy, image, category and description there. Optional `commerceIds` are opaque references to verified provider product, variant and category identifiers. Current placeholder artwork can be replaced by product photography without changing the page module.

The add-to-cart interaction uses the local product ID and quantity. Until the Shopify UI migration, this does not reserve inventory or submit an order. Product prices marked as a quote are presented without converting them into numeric totals.

## Cart preview

`CartProvider` in `modules/cart/context` is mounted from the root layout. It persists local lines to `bdmr-cart-v1`; `CartContents` resolves each local product ID against the current local catalog. Quantity zero removes the item. The subtotal shown for labeled rupee prices is an estimate; shipping, tax, price validity and availability are unconfirmed. Quote-only items are called out, and order confirmation links to Contact.

The Shopify commerce module is separate from this local preview. When the UI is migrated, resolve products to Shopify variant IDs, then use the service's cart operations and persist the returned cart ID. Never treat a local presentation ID as a commerce provider ID.

## Account preview

`ProfileEditor` persists a local draft under `bdmr-profile-draft-v1`. It is not a login and does not read or write Shopify. The Shopify Customer Account API and Better Auth integration are implemented separately; connect the UI through protected same-origin endpoints when migrating the page.

## Shared mobile menu

`BottomNavigation` is mounted once in `app/layout.tsx`, so every page shows Home, Categories, Offers, Blog and Account on small screens. Home-section links target IDs in the landing page.
