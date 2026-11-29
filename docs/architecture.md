# Frontend architecture

## Project boundaries

- The app directory contains route files and route composition only.
- Feature implementation lives in modules, grouped by dashboard, catalog, product, cart, profile, about, contact and blog.
- Shared brand, header and footer components live in component.
- Shadcn primitives live in components/ui.
- Site presentation content and current local catalog records live in lib/site-data.ts.
- Future Zoho Commerce transport types live in lib/commerce/schema.ts. API access will be added behind a server-side commerce adapter.
- Replaceable product and category illustrations live in public/placeholders.

## Route and module map

| Route | Route file | Feature module |
| --- | --- | --- |
| / | app/page.tsx | modules/dashboard |
| /about | app/about/page.tsx | modules/about |
| /contact | app/contact/page.tsx | modules/contact |
| /shop/[category] | app/shop/[category]/page.tsx | modules/catalog |
| /products/[slug] | app/products/[slug]/page.tsx | modules/product |
| /cart | app/cart/page.tsx | modules/cart |
| /account | app/account/page.tsx | modules/profile |
| /blog | app/blog/page.tsx | modules/blog |
| /blog/[slug] | app/blog/[slug]/page.tsx | modules/blog |

Blog slugs, product slugs and product categories are returned from local data for build-time prerendering. The category route keeps URL-dependent content inside its Suspense boundary as required by the installed Next.js Cache Components configuration. The five-link mobile navigation is shared from the root layout; its home-section links target the landing-page anchors.

## UI conventions

Prefer small feature components and reuse an installed Shadcn component before writing a new control. The current Shadcn set includes Button, Carousel, Navigation Menu, Card, Dialog, Input and Textarea. The homepage carousels, category picker dialog and desktop Shop menu use their matching primitives; product and blog cards and the Contact form reuse Card, Button and form controls.

Keep styling in Tailwind utilities. Add global CSS only when a design cannot be expressed with utilities. Route modules should not call Zoho directly. Any future network call or secret credential belongs on the server side.
