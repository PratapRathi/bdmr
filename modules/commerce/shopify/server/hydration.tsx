import "server-only";
import { dehydrate, HydrationBoundary, type FetchQueryOptions } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { getQueryClient } from "@/lib/tanstack/query-client";

export async function CommerceHydrationBoundary({ queries, children }: { queries: Array<FetchQueryOptions>; children: ReactNode }) {
  const queryClient = getQueryClient();
  await Promise.all(queries.map((query) => queryClient.prefetchQuery(query)));
  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
