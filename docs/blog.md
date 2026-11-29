# Cricket Journal

The Blog link opens the article index at /blog. Each post has a prerendered detail route at /blog/[slug]. Blog-specific data and content live in modules/blog/data/blog-posts.ts; reusable cards and page sections live beside them in modules/blog/ui.

## Updating an article

Add or edit a BlogPost record in blog-posts.ts. Keep the slug unique. Update its title, excerpt, SEO title and description, keywords, category, publication date label, illustration and article sections together. Article bodies are arrays of sections, each with a heading, paragraphs and optional bullet points. Source links are displayed at the end of the article.

The dynamic route generates static params from the post list and creates per-article title, description, keywords and Open Graph article metadata. BlogPosting JSON-LD is rendered with each detail page. The current SVG thumbnails are placeholders and can be replaced by approved imagery.

The initial articles cover BDMR’s Meerut history, cricket bat selection, a club and academy kit checklist, and bat preparation and care. Company facts are based on the official BDMR website. General care guidance includes an external manufacturer reference and advises readers to follow the instructions for their specific bat.
