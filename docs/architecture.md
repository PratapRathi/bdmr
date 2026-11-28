# Frontend architecture

```text
app/                         routes and route composition only
component/                   shared brand, header/mega menu, and footer
modules/dashboard/ui/        homepage sections and feature-specific components
modules/about/ui/             about page content
modules/contact/ui/           contact information and inquiry UI
modules/catalog/ui/           category-based product listing
components/ui/               installed Shadcn UI primitives
lib/site-data.ts             frontend company, category, and product data
public/placeholders/         replaceable SVG category and product art
docs/                        implementation handoff notes
memory.md                    maintained project context and change log
```

Keep route files focused on routing and composing module-level pages. Each module owns its sections and hooks. Put genuinely shared components in the root `/component` folder. Prefer the installed Shadcn components before adding custom controls. Use Tailwind utilities and introduce custom CSS only when a design cannot be expressed cleanly with Tailwind. When commerce is introduced, move catalog access behind a typed `lib/commerce/` adapter; UI components should not call Zoho directly. Add client components only for browser-only behavior such as cart mutation, drawer state, filtering, or animation.
