# Landing page

The homepage follows the supplied BDMR desktop and mobile references: dark navy header and photo-led hero, red calls to action, a white product surface, category tiles, featured products and a shared footer. The mobile layout stacks sections vertically and keeps the bottom navigation visible.

## Sections and data

| Area | Current implementation | Data or future source |
| --- | --- | --- |
| Header | Shadcn Navigation Menu on desktop; tap-to-open category list on mobile | Category data in lib/site-data.ts |
| Hero | Auto-advancing, looping Shadcn Carousel with arrows, selectable slide indicators and three unique campaign images; pauses for reduced-motion preference | Campaign copy and image paths in lib/site-data.ts; source assets in public/carousel |
| Categories and subcategories | Horizontal Shadcn Carousel with always-visible chevrons; View All opens a responsive grid of category tiles | lib/site-data.ts; SVGs in public/placeholders/categories |
| Featured products | Horizontal Shadcn Carousel with chevrons and reusable product cards sized to match category tiles; no filter pills | lib/site-data.ts; SVGs in public/placeholders/products |
| Benefits and supporting content | Benefit strip, brand legacy and newsletter panels | Current presentation copy |
| Footer | Shared across all public pages | Company and category data in lib/site-data.ts |

The desktop Shop panel opens on hover or keyboard focus and uses Shadcn Navigation Menu positioning to stay within the viewport. On mobile, the menu button opens a scrollable list of categories and subcategories, plus About Us, Contact Us and Blog links.

The hero carousel advances automatically every five seconds and loops across three distinct campaign messages and images. It respects the reduced-motion system setting. Use the arrow controls or slide indicators to navigate manually. Carousel text, destinations and image paths are edited in the heroSlides export in lib/site-data.ts. The category and featured rows scroll horizontally on touch and have chevron controls.

The landing page omits custom-bat, What's New and Deals/Offers promotional panels. The mobile menu is shared across routes and contains Home, Categories, Offers, Blog and Account; Offers links to featured gear while there is no offers page. Search, wishlist, newsletter and product inquiry controls remain frontend previews. The cart and profile draft persist in browser storage, but are not linked to an account or checkout API. Replaceable SVG product/category illustrations remain temporary assets.
