"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({ baseURL: process.env.NEXT_PUBLIC_APP_URL });
export const { signIn, signOut, useSession } = authClient;

export async function signInWithShopify(callbackURL = "/account") {
  if (process.env.NEXT_PUBLIC_SHOPIFY_AUTH_ENABLED !== "true") throw new Error("Shopify customer sign-in is not configured");
  return signIn.social({ provider: "shopify-customer", callbackURL });
}
