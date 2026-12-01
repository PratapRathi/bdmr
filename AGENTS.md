<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## BDMR project conventions

- Before starting any task, read `/memory.md` for the current project context and working agreement.
- Follow the existing project structure for all new code. If a task appears to require changing the structure or ownership boundaries, ask the user before making that change.
- Keep `app/` for routing and route composition only. Implement feature code in `/modules`.
- Each module owns its components, hooks, and related feature code. Put shared components in root `/component`.
- Keep shared site data in `/lib/site-data.ts` and project documentation in `/docs`.
- Prefer small reusable components.
- Use Tailwind CSS. Write custom CSS only when essential.
- Before creating a custom UI component, check the installed Shadcn components and reuse a relevant component when available.
- Keep commerce integration decoupled from the storefront features; Shopify is the selected provider, with public storefront and protected customer API boundaries.
- Update `/memory.md` after each implementation task/action and keep docs in sync with the codebase.
- Do not restore the removed landing-page prototype unless the user asks.
