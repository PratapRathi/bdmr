import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BlogPost } from "@/modules/blog/data/blog-posts";

export function BlogPostCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  return (
    <Link href={"/blog/" + post.slug} className="group block h-full">
      <Card className="h-full border-slate-200 bg-white p-0 shadow-sm transition-all group-hover:-translate-y-1 group-hover:shadow-lg">
        <div className={"relative bg-slate-100 " + (featured ? "aspect-[2/1]" : "aspect-[1.55]")}>
          <Image src={post.image} alt={post.imageAlt} fill sizes={featured ? "(max-width: 768px) 100vw, 60vw" : "(max-width: 768px) 100vw, 33vw"} className="object-contain p-8" />
          <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-red-700">{post.category}</span>
        </div>
        <CardContent className="grid gap-3 p-5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <time dateTime={post.publishedAt}>{post.publishedDateLabel}</time><span aria-hidden="true">·</span><span>{post.readingTime}</span>
          </div>
          <h2 className={featured ? "text-2xl font-extrabold tracking-tight sm:text-3xl" : "text-lg font-extrabold tracking-tight"}>{post.title}</h2>
          <p className="text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
          <span className="mt-1 inline-flex items-center gap-2 text-sm font-bold text-red-700">Read article <ArrowRight size={15} /></span>
        </CardContent>
      </Card>
    </Link>
  );
}
