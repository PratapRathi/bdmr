"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { commerceMutations } from "@/modules/commerce/shopify/client/mutations";
import { commerceQueries } from "@/modules/commerce/shopify/client/queries";
import { commerceKeys } from "@/lib/tanstack/query-keys";
import { useSession, signInWithShopify } from "@/modules/auth/client/auth-client";
import type { CartAction, CartSnapshot } from "@/modules/commerce/shopify/shared/types";
import type { CartViewModel } from "@/modules/cart/types";

const CHANGE_KEY = "bdmr-cart-changed-v2";
export type CartContextValue = {
  cart: CartViewModel | null;
  isReady: boolean;
  isLoading: boolean;
  isUpdating: boolean;
  isMutationPending: boolean;
  isRefreshing: boolean;
  isSignedIn: boolean;
  isSessionUnknown: boolean;
  error: string | null;
  warning: string | null;
  notices: string[];
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  setQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  checkout: () => Promise<void>;
  refresh: () => void;
  retrySession: () => Promise<void>;
  login: () => Promise<void>;
};
export const CartContext = createContext<CartContextValue | null>(null);
const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Your cart could not be updated. Please try again.";

function toCartViewModel(cart: NonNullable<CartSnapshot["cart"]>): CartViewModel {
  return {
    totalCount: cart.totalQuantity, subtotal: cart.cost.subtotalAmount, total: cart.cost.totalAmount,
    lines: cart.lines.map((line) => ({
      id: line.id, quantity: line.quantity, title: line.merchandise.product.title,
      href: `/products/${line.merchandise.product.handle}`, variantTitle: line.merchandise.title,
      imageUrl: (line.merchandise.image ?? line.merchandise.product.featuredImage)?.url ?? null,
      imageAlt: (line.merchandise.image ?? line.merchandise.product.featuredImage)?.altText ?? line.merchandise.product.title,
      unitPrice: line.cost.amountPerQuantity, lineTotal: line.cost.totalAmount,
    })),
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const sessionResolved = !session.isPending && !session.isRefetching && !session.error;
  const reportedScope = session.data?.user.id ?? "guest";
  const [verifiedScope, setVerifiedScope] = useState<string | null>(null);
  // Keep the last confirmed scope while a later session check is pending or fails.
  if (sessionResolved && verifiedScope !== reportedScope) setVerifiedScope(reportedScope);
  const scope = sessionResolved ? reportedScope : verifiedScope ?? "guest";
  const scopeMatchesSession = sessionResolved && scope === reportedScope;
  const refetchSession = session.refetch;
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<{ scope: string; message: string } | null>(null);
  const [actionWarning, setActionWarning] = useState<{ scope: string; message: string } | null>(null);
  const busy = useRef(false);
  const mutation = useMutation(commerceMutations.cart(scope));
  const cartQuery = useQuery({ ...commerceQueries.cart(scope), enabled: scopeMatchesSession });
  const previousScope = useRef(scope);

  useEffect(() => {
    if (previousScope.current !== scope) {
      queryClient.removeQueries({ queryKey: commerceKeys.cart(previousScope.current) });
      queryClient.removeQueries({ queryKey: commerceKeys.customer() });
      setActionWarning(null);
      previousScope.current = scope;
    }
  }, [scope, queryClient]);

  useEffect(() => {
    const refresh = () => { if (!document.hidden) void queryClient.invalidateQueries({ queryKey: commerceKeys.cart(scope) }); };
    const storage = (event: StorageEvent) => { if (event.key === CHANGE_KEY) refresh(); };
    const pageShow = (event: PageTransitionEvent) => { if (event.persisted) refresh(); };
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", pageShow);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", pageShow);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [scope, queryClient]);

  const runAction = async (input: CartAction) => {
    if (!scopeMatchesSession) throw new Error("Please wait while we verify your account session.");
    if (busy.current || cartQuery.isFetching) throw new Error("Please wait for your cart to finish updating.");
    busy.current = true;
    setActionError(null);
    setActionWarning(null);
    try {
      const result = await mutation.mutateAsync(input);
      if (previousScope.current !== scope) throw new Error("Your sign-in status changed. Please refresh your cart.");
      const warning = result.cart?.warnings.map((item) => item.message).filter(Boolean).join(" ");
      if (warning) setActionWarning({ scope, message: warning });
      queryClient.setQueryData(commerceKeys.cart(scope), result);
      try { localStorage.setItem(CHANGE_KEY, `${Date.now()}:${Math.random()}`); } catch { /* The cart remains usable with cookies. */ }
      return result;
    } catch (error) {
      setActionError({ scope, message: errorMessage(error) });
      void queryClient.invalidateQueries({ queryKey: commerceKeys.cart(scope) });
      throw error;
    } finally { busy.current = false; }
  };
  const refresh = useCallback(() => {
    setActionError(null);
    if (queryClient.getQueryState(commerceKeys.cart(scope))?.fetchStatus === "fetching") return;
    void queryClient.invalidateQueries({ queryKey: commerceKeys.cart(scope) });
  }, [queryClient, scope]);
  const retrySession = useCallback(async () => {
    try {
      await refetchSession();
    } catch {
      // Better Auth exposes the failure through the session hook state.
    }
  }, [refetchSession]);
  const value: CartContextValue = {
    cart: cartQuery.data?.cart ? toCartViewModel(cartQuery.data.cart) : null,
    isReady: scopeMatchesSession && cartQuery.isSuccess,
    isLoading: !cartQuery.data && (!scopeMatchesSession || cartQuery.isPending),
    isUpdating: !scopeMatchesSession || mutation.isPending || cartQuery.isFetching,
    isMutationPending: mutation.isPending,
    isRefreshing: Boolean(cartQuery.data && cartQuery.isFetching),
    isSignedIn: scope !== "guest",
    isSessionUnknown: Boolean(session.error),
    error: actionError?.scope === scope ? actionError.message : session.error ? "Your account session could not be verified." : cartQuery.error ? errorMessage(cartQuery.error) : null,
    warning: actionWarning?.scope === scope
      ? actionWarning.message
      : cartQuery.data?.cart?.warnings.map((item) => item.message).filter(Boolean).join(" ") || null,
    notices: cartQuery.data?.notices ?? [],
    addItem: async (variantId, quantity = 1) => {
      await runAction({ action: "add", variantId, quantity });
    },
    setQuantity: async (lineId, quantity) => { await runAction({ action: "update", lineId, quantity }); },
    removeItem: async (lineId) => { await runAction({ action: "remove", lineId }); },
    checkout: async () => {
      const result = await runAction({ action: "checkout" });
      if (result.checkoutUrl) window.location.assign(result.checkoutUrl);
    },
    refresh,
    retrySession,
    login: async () => {
      try {
        const result = await signInWithShopify("/cart");
        if (result.error) throw new Error("Sign-in could not be started. Please try again.");
      } catch (error) { setActionError({ scope, message: errorMessage(error) }); }
    },
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
