# Future Zoho Commerce integration

The current storefront is frontend-only. Local site records continue to power the interface; no Zoho credentials, requests or writes are used in the browser.

## Typed transport boundary

lib/commerce/schema.ts defines API transport shapes for product records, variants, categories, media, customer profiles, addresses, cart items, add-to-cart requests, cart responses, pagination and API envelopes. Zoho identifiers are opaque strings or numbers because its API references expose both forms. Prices and available stock accept string or numeric values for the same reason.

Current StoreProduct and StoreCategory records can carry optional Zoho ID references. Leave them unset until BDMR has verified IDs from its own Zoho store. Do not treat local display slugs as Zoho IDs.

## Product, cart and profile modules

- `/products/[slug]` renders one local StoreProduct and generates metadata from its name and description. `commerceIds.productId`, `commerceIds.variantId` and `commerceIds.categoryId` are optional crosswalks; populate them only from the BDMR Zoho store.
- `/cart` currently stores `{ productId, quantity }` lines in local storage under `bdmr-cart-v1`. This is intentionally a storefront draft, not a Zoho cart. The official Add to Cart request requires a Zoho `product_variant_id`; the future adapter must resolve the local product/selected option to that verified variant ID and send `quantity`, optional `cart_id` and `custom_fields`.
- Zoho cart response fields are modeled in `ZohoCommerceCart`: `cart_id`, `count`, `sub_total`, `total_price`, currency formatting fields, `checkout_url` and `items`. Keep the server response separate from the local draft and use Zoho totals once connected.
- `/account` saves a local profile draft with Zoho-style first/last name, email, phone/mobile and shipping address fields. It is not authenticated or synchronized. The future profile adapter should read the signed-in user's `profile` and `contacts_zos_response.contact` records and map address fields carefully.
- Product prices currently come from presentation labels and some products are quote-only. The cart subtotal is therefore only indicative until Zoho prices, variant selection, stock, shipping and tax are available.

## Recommended integration flow

1. Build a server-side adapter that reads the Zoho store organization and OAuth credentials from server-only environment variables.
2. Fetch and validate Zoho product/category payloads against the transport types.
3. Map those payloads into a stable storefront view model consumed by dashboard and catalog modules.
4. Keep customer profile and checkout/address calls in authenticated server-side flows; never serialize a Zoho token into client code.
5. Confirm the live store's currency, variant fields, stock behavior, categories, customer sign-in requirements and tax/shipping rules before replacing local demo content.

Zoho's product records expose product IDs, URLs, descriptions, brand, categories, SEO fields and variants with IDs, SKUs, rates, label rates and stock. Its category records use category IDs, parent IDs, menu visibility and ordering. The signed-in user profile and checkout address endpoints have their own response envelopes and address field names, which the initial schema records separately.

## Official references

- Zoho Commerce Products API: https://www.zoho.com/commerce/api/products.html
- Zoho Commerce Product response: https://www.zoho.com/commerce/api/product.html
- Zoho Commerce Categories API: https://www.zoho.com/commerce/api/list-all-categories.html
- Zoho Commerce Get User Profile: https://www.zoho.com/commerce/api/get-user-profile.html
- Zoho Commerce Add to Cart: https://www.zoho.com/commerce/api/add-to-cart.html
- Zoho Commerce Get Cart: https://www.zoho.com/commerce/api/get-cart.html
- Zoho Commerce Add Address: https://www.zoho.com/commerce/api/add-address.html
- Zoho Commerce Storefront API overview: https://www.zoho.com/commerce/api/introduction-to-storefront-api.html
