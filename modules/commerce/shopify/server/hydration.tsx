import "server-only";
import { dehydrate, HydrationBoundary, type UseQueryOptions } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { getQueryClient } from "@/lib/tanstack/query-client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type HydratableQuery = UseQueryOptions<any, any, any, any>;

export async function CommerceHydrationBoundary({
  queries,
  children,
}: {
  queries: readonly HydratableQuery[];
  children: ReactNode;
}) {
  const queryClient = getQueryClient();
  await Promise.all(queries.map((query) => queryClient.query(query))).catch(() => undefined);
  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
