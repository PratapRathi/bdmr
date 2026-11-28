<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## BDMR project conventions

- Keep `app/` for routing and route composition only. Implement feature code in `/modules`.
- Each module owns its components, hooks, and related feature code. Put shared components in root `/component`.
- Prefer small reusable components.
- Use Tailwind CSS. Write custom CSS only when essential.
- Before creating a custom UI component, check the installed Shadcn components and reuse a relevant component when available.
- This is a frontend-only phase. Store site-wide data in `/lib/site-data.ts`; defer commerce service integration until requested.
- Read and update `/memory.md` before/after each implementation action. Keep docs in sync with the codebase.
- Do not restore the removed landing-page prototype unless the user asks.
