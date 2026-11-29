import type { Metadata } from "next";
import { BlogPage } from "@/modules/blog/ui/BlogPage";

export const metadata: Metadata = {
  title: "BDMR Cricket Journal | Buying Guides and Gear Advice",
  description: "Explore cricket bat buying guides, kit checklists, bat care tips and the story of BDMR Cricket Solutions in Meerut.",
  keywords: ["cricket equipment guides", "cricket bat buying guide", "cricket kit checklist", "BDMR Cricket Solutions"],
  openGraph: {
    title: "BDMR Cricket Journal",
    description: "Practical cricket gear advice, buying guides and stories from BDMR.",
    type: "website",
  },
};

export default function BlogRoute() {
  return <BlogPage />;
}
