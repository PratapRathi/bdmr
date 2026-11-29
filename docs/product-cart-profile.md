# Product, cart and account modules

## Routes and ownership

| Route | Module | Purpose |
| --- | --- | --- |
| `/products/[slug]` | `modules/product` | Product details, category trail, local add-to-cart control and related items |
| `/cart` | `modules/cart` | Browser-persisted product quantities and indicative subtotal |
| `/account` | `modules/profile` | Browser-persisted contact and delivery profile draft |

Route files in `app/` stay small. Route data and user interactions live in the matching module.

## Product details

Product detail pages are generated from `storeProducts` in `lib/site-data.ts`. Add product display copy, image, category and description there. `commerceIds` is an optional mapping to verified Zoho product, variant and category identifiers. Current placeholder artwork can be replaced by product photography without changing the page module.

The add-to-cart interaction uses the local product ID and quantity. Until Zoho integration, this does not reserve inventory or submit an order. Product prices marked as a quote are presented without converting them into numeric totals.

## Cart preview

`CartProvider` in `modules/cart/context` is mounted from the root layout. It persists local lines to `bdmr-cart-v1`; `CartContents` resolves each local product ID against the current local catalog. Quantity zero removes the item. The subtotal shown for labeled rupee prices is an estimate; shipping, tax, price validity and availability are unconfirmed. Quote-only items are called out, and order confirmation links to Contact.

When integrating Zoho, keep a server-side adapter between this UI and the API. Resolve every product to its Zoho variant ID, then send Zoho's `product_variant_id`, `quantity`, cart ID and any product custom fields. Replace the local storage adapter with the returned `cart_id` and cart response. Never treat the local product ID as an API variant ID.

## Account preview

`ProfileEditor` persists a local draft under `bdmr-profile-draft-v1`. Its field names follow Zoho's profile/contact/address records (`first_name`, `last_name`, `email_address`, `mobile`, `shipping_address`, and address fields). It is not a login and does not read or write Zoho. Once authentication is implemented, hydrate the form from the signed-in profile and save through a server-side adapter.

## Shared mobile menu

`BottomNavigation` is mounted once in `app/layout.tsx`, so every page shows Home, Categories, Offers, Blog and Account on small screens. Home-section links target IDs in the landing page.
