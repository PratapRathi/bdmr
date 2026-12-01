import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { StoreFooter } from "@/components/StoreFooter";
import { StoreHeader } from "@/components/StoreHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBlogPost } from "@/modules/blog/data/blog-posts";
import { storeCategories } from "@/lib/site-data";

function sectionId(heading: string) {
  return heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function BlogPostPage({ slug }: { slug: string }) {
  const post = getBlogPost(slug);
  if (!post) notFound();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    articleSection: post.category,
    keywords: post.keywords.join(", "),
    author: { "@type": "Organization", name: "BDMR Cricket Solutions" },
    publisher: { "@type": "Organization", name: "BDMR Cricket Solutions" },
  };

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <StoreHeader />
      <main>
        <div className="mx-auto max-w-5xl px-5 pt-7 sm:px-8">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-700"><ArrowLeft size={16} /> All articles</Link>
        </div>
        <article className="mx-auto max-w-5xl px-5 pb-14 pt-6 sm:px-8 sm:pb-20">
          <header className="max-w-3xl">
            <p className="text-xs font-bold tracking-[.2em] text-red-700">{post.category}</p>
            <h1 className="mt-3 text-4xl font-black leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">{post.excerpt}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span>BDMR Editorial</span><span aria-hidden="true">·</span>
              <time dateTime={post.publishedAt}>{post.publishedDateLabel}</time><span aria-hidden="true">·</span><span>{post.readingTime}</span>
            </div>
          </header>
          <div className="relative mt-8 aspect-[16/7] overflow-hidden rounded-2xl bg-slate-100">
            <Image src={post.image} alt={post.imageAlt} fill priority sizes="(max-width: 768px) 100vw, 960px" className="object-contain p-10 sm:p-16" />
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
            <div className="max-w-3xl space-y-9">
              {post.sections.map((section) => (
                <section id={sectionId(section.heading)} key={section.heading} className="scroll-mt-8">
                  <h2 className="text-2xl font-extrabold tracking-tight">{section.heading}</h2>
                  <div className="mt-3 space-y-4 text-base leading-8 text-slate-700">
                    {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                  {section.points && (
                    <ul className="mt-4 grid gap-2 pl-5 text-base leading-7 text-slate-700 marker:text-red-600">
                      {section.points.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  )}
                </section>
              ))}
              <Card className="border-slate-200 bg-slate-50 p-0">
                <CardContent className="p-5 sm:p-6">
                  <h2 className="text-xl font-extrabold">Explore BDMR cricket gear</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">Browse the range or ask the BDMR team about current models, sizes and availability.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {storeCategories.slice(0, 3).map((category) => <Link key={category.slug} href={"/shop/" + category.slug} className="rounded-full bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-200 hover:text-red-700">{category.name}</Link>)}
                  </div>
                  <Button className="mt-5 bg-red-600 font-bold text-white hover:bg-red-700" render={<Link href="/contact" />}>Contact BDMR <ArrowRight size={16} /></Button>
                </CardContent>
              </Card>
              <section>
                <h2 className="text-lg font-extrabold">References</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {post.sources.map((source) => <li key={source.href}><a className="text-red-700 underline underline-offset-4" href={source.href} target="_blank" rel="noreferrer">{source.label}</a></li>)}
                </ul>
              </section>
            </div>
            <aside className="hidden lg:block">
              <Card className="sticky top-6 border-slate-200 p-0">
                <CardContent className="p-5">
                  <p className="text-xs font-bold tracking-[.18em] text-red-700">IN THIS ARTICLE</p>
                  <nav className="mt-4 space-y-3 text-sm">
                    {post.sections.map((section) => <a key={section.heading} href={"#" + sectionId(section.heading)} className="block leading-snug text-slate-600 hover:text-red-700">{section.heading}</a>)}
                  </nav>
                </CardContent>
              </Card>
            </aside>
          </div>
        </article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      </main>
      <StoreFooter />
    </div>
  );
}
