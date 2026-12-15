"use client";

import { useEffect } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { commerceApi } from "@/modules/commerce/shopify/client/api";
import { commerceKeys } from "@/lib/tanstack/query-keys";
import { useSession } from "@/modules/auth/client/auth-client";
import type { Connection, CustomerOrder } from "@/modules/commerce/shopify/shared/types";
import { flattenUniqueOrderPages } from "@/modules/orders/order-pages";
import { OrderHistoryUnavailable } from "@/modules/orders/ui/OrderHistoryUnavailable";
import { OrderHistoryView } from "@/modules/orders/ui/OrderHistoryView";

export function OrderHistoryFeature({ customerId, initialPage, initialError = false }: { customerId: string; initialPage: Connection<CustomerOrder> | null; initialError?: boolean }) {
  const router = useRouter();
  const session = useSession();
  const sessionResolved = !session.isPending && !session.isRefetching;
  const sessionVerified = sessionResolved && !session.error;
  const currentUserId = session.data?.user.id ?? null;
  const sessionMatchesPage = sessionVerified && currentUserId === customerId;
  useEffect(() => {
    if (!sessionVerified || sessionMatchesPage) return;
    if (!currentUserId) router.replace("/");
    else router.refresh();
  }, [currentUserId, router, sessionMatchesPage, sessionVerified]);
  const ordersQuery = useInfiniteQuery({
    queryKey: commerceKeys.orderHistory(customerId),
    queryFn: ({ pageParam }) => commerceApi.customerOrders(pageParam ?? undefined),
    initialPageParam: null as string | null,
    initialData: initialPage ? { pages: [initialPage], pageParams: [null] } : undefined,
    getNextPageParam: (lastPage) => lastPage.pageInfo.hasNextPage ? lastPage.pageInfo.endCursor ?? undefined : undefined,
    enabled: !initialError && sessionMatchesPage,
    staleTime: 60_000,
    retry: false,
  });

  if (session.error) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-8">
        <p className="text-sm text-slate-600" role="status">We couldn’t verify your account session, so your orders are paused.</p>
        <button type="button" onClick={() => void session.refetch()} className="mt-3 text-sm font-semibold text-red-700 underline underline-offset-2">Check again</button>
      </main>
    );
  }
  if (!sessionResolved) {
    return <main role="status" className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 text-sm text-slate-600 sm:px-8">Checking your account session…</main>;
  }
  if (!currentUserId) {
    return <main role="status" className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 text-sm text-slate-600 sm:px-8">Returning to the storefront…</main>;
  }
  if (!sessionMatchesPage) {
    return <main role="status" className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 text-sm text-slate-600 sm:px-8">Refreshing your account orders…</main>;
  }
  if (initialError || ordersQuery.isError && !ordersQuery.data) {
    return <OrderHistoryUnavailable onRetry={() => router.refresh()} />;
  }

  return (
    <OrderHistoryView
      orders={ordersQuery.data ? flattenUniqueOrderPages(ordersQuery.data.pages) : []}
      isLoadingMore={ordersQuery.isFetchingNextPage}
      hasMore={Boolean(ordersQuery.hasNextPage)}
      loadMoreError={ordersQuery.isFetchNextPageError ? "More orders could not be loaded. Try again." : null}
      onLoadMore={() => void ordersQuery.fetchNextPage()}
    />
  );
}
