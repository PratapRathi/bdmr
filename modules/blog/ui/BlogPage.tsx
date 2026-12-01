import { StoreFooter } from "@/components/StoreFooter";
import { StoreHeader } from "@/components/StoreHeader";
import { blogPosts } from "@/modules/blog/data/blog-posts";
import { BlogPostCard } from "@/modules/blog/ui/BlogPostCard";

export function BlogPage() {
  const [featuredPost, ...articles] = blogPosts;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <StoreHeader />
      <main>
        <section className="bg-[#07121d] px-5 py-12 text-white sm:px-8 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-bold tracking-[.24em] text-red-400">THE BDMR CRICKET JOURNAL</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">Play better with the right know-how.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">Buying guides, gear checklists and cricket equipment advice from BDMR, a cricket brand rooted in Meerut.</p>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div><p className="text-xs font-bold tracking-[.2em] text-red-600">FEATURED STORY</p><h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Learn about the game and the gear</h2></div>
            <p className="hidden text-sm text-slate-500 sm:block">{blogPosts.length} articles</p>
          </div>
          <BlogPostCard post={featuredPost} featured />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((post) => <BlogPostCard key={post.slug} post={post} />)}
          </div>
        </section>
      </main>
      <StoreFooter />
    </div>
  );
}
