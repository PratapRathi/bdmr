"use client";

import { useState } from "react";
import { signInWithShopify, signOut, useSession } from "@/modules/auth/client/auth-client";

export function useProfileMenu() {
  const session = useSession();
  const [error, setError] = useState<string | null>(null);

  async function login() {
    setError(null);
    try {
      await signInWithShopify("/");
    } catch {
      setError("Something went wrong. Please try again later.");
    }
  }

  async function logout() {
    setError(null);
    try {
      await signOut();
    } catch {
      setError("We couldn’t sign you out. Please try again.");
    }
  }

  async function retrySession() {
    try {
      await session.refetch();
    } catch {
      // Better Auth exposes the failure through the session hook state.
    }
  }

  return {
    isPending: session.isPending || session.isRefetching || Boolean(session.error),
    isSessionUnknown: Boolean(session.error),
    isSignedIn: Boolean(session.data?.user),
    name: session.data?.user?.name ?? null,
    email: session.data?.user?.email ?? null,
    error,
    onLogin: login,
    onLogout: logout,
    onRetrySession: retrySession,
  };
}
