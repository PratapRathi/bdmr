# Landing page

The homepage follows the supplied BDMR desktop and mobile references: dark navy header and photo-led hero, red calls to action, a white product surface, category tiles, featured products, customer ratings and reviews, and a shared footer. The mobile layout stacks sections vertically and keeps the bottom navigation visible.

## Sections and data

| Area | Current implementation | Data or future source |
| --- | --- | --- |
| Header | Shadcn Navigation Menu on desktop; tap-to-open category list on mobile; profile icon opens session-aware login/account/logout menu | Category data in lib/site-data.ts; session from Better Auth |
| Hero | Auto-advancing, looping Shadcn Carousel with arrows, selectable slide indicators and three campaign images; pauses for reduced-motion preference | Campaign copy and image paths in lib/site-data.ts; source assets in public/carousel |
| Categories and subcategories | Horizontal Shadcn Carousel with always-visible chevrons; View All opens a responsive grid of category tiles | lib/site-data.ts; SVGs in public/placeholders/categories |
| Featured products | Horizontal Shadcn Carousel with chevrons and the same Shopify product cards used on `/shop`, with a yellow Featured badge | Shopify collection handle `featured`; collection product image, title, tags and price |
| Ratings and reviews | Static rating summary, five-star distribution bars and two customer review cards, placed after featured products | BDMR testimonial page on IndiaMART; snapshot in `storeRatingAndReviews` in lib/site-data.ts |
| Benefits and supporting content | Benefit strip, brand legacy and newsletter panels | Current presentation copy |
| Footer | Shared across all public pages | Company and category data in lib/site-data.ts |

The ratings section shows a 4.4/5 average from 256 users, the published star distribution and two short written reviews. The displayed snapshot was recorded on 2026-12-16 and is maintained manually in `lib/site-data.ts`; the “Read all reviews” link opens the [BDMR testimonial page](https://www.bdmcricket.net/testimonial.html). The source also publishes Response, Quality and Delivery satisfaction percentages, which are not shown in the landing-page section.

The desktop Shop panel opens on hover or keyboard focus and uses Shadcn Navigation Menu positioning to stay within the viewport. Its content panel is capped at 760px on laptop-sized screens. On mobile, the menu button opens a scrollable list of categories and subcategories, plus About Us, Contact Us and Blog links. The profile icon opens a compact menu; it offers Shopify login when signed out and profile/logout actions for an active Better Auth session.

The hero carousel advances automatically every five seconds and loops across three distinct campaign messages and images. It respects the reduced-motion system setting. Use the arrow controls or slide indicators to navigate manually. Carousel text, destinations and image paths are edited in the heroSlides export in lib/site-data.ts. The category and featured rows scroll horizontally on touch and have chevron controls. The featured carousel loads up to 12 products from Shopify's `featured` collection. Featured product cards use a 5:4 image frame, shorter than the square frame on standard catalog cards, and the carousel track has vertical padding to keep card outlines and hover shadows visible.

The legacy and newsletter panels form a separate support section after the white catalog frame. Their outer width matches the catalog frame, with no extra horizontal inset. The landing page omits custom-bat, What's New and Deals/Offers promotional panels. The mobile menu is shared across routes and contains Home, Categories, Offers, Blog and Account; Offers links to featured gear while there is no offers page. Search, wishlist, newsletter and product inquiry controls remain frontend previews. The profile form is still a local draft and is not yet backed by Shopify customer data. Replaceable SVG product/category illustrations remain temporary assets.
