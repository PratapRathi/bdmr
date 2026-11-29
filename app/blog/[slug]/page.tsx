import type { Metadata } from "next";
import { BlogPostPage } from "@/modules/blog/ui/BlogPostPage";
import { getBlogPost, getBlogStaticParams } from "@/modules/blog/data/blog-posts";

export function generateStaticParams() {
  return getBlogStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    return { title: "Article not found | BDMR Cricket Journal" };
  }

  return {
    title: post.seoTitle,
    description: post.seoDescription,
    keywords: post.keywords,
    openGraph: {
      title: post.seoTitle,
      description: post.seoDescription,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.publishedAt,
      authors: ["BDMR Editorial"],
    },
  };
}

export default async function BlogPostRoute({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  return <BlogPostPage slug={slug} />;
}
