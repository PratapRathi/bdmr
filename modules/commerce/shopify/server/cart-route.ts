import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { auth } from "@/modules/auth/server/auth";
import { shopifyCommerceService } from "./service";
import { createCartGraphQL } from "./client";
import { createStorefrontCommerceService, CartMutationError } from "../shared/storefront-service";
import { CartSessionError, runCartSession } from "./cart-session";
import { customerCartStore } from "./customer-cart";
import { sealCart, unsealCart } from "./cart-seal";
import { resolveShopperCountryCode } from "./shopper-context";

const cookieName = "bdmr-guest-cart-v2";
const cartId = z.string().min(1).max(2048);
const scope = z.string().min(1).max(255);
const quantity = z.number().int().min(1).max(100);
export const cartActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("load"), scope, legacyCartId: cartId.optional() }),
  z.object({ action: z.literal("add"), scope, variantId: z.string().regex(/^gid:\/\/shopify\/ProductVariant\/\d+$/), quantity }),
  z.object({ action: z.literal("update"), scope, lineId: cartId, quantity: quantity.min(0) }),
  z.object({ action: z.literal("remove"), scope, lineId: cartId }),
  z.object({ action: z.literal("checkout"), scope }),
]);

export async function handleCartRequest(request: NextRequest) {
  const responseHeaders = new Headers({ "Cache-Control": "private, no-store", Vary: "Cookie" });
  try {
    const origin = request.headers.get("origin");
    const expectedOrigin = new URL(process.env.BETTER_AUTH_URL || request.url).origin;
    if (!origin || (origin !== request.nextUrl.origin && origin !== expectedOrigin) || request.headers.get("sec-fetch-site") === "cross-site") {
      throw new CartSessionError("This cart request is not allowed.", 403);
    }
    if (!request.headers.get("content-type")?.includes("application/json")) throw new CartSessionError("Expected a JSON request.", 415);
    const input = cartActionSchema.parse(await request.json());
    const session = await auth.api.getSession({ headers: request.headers });
    if (input.scope !== (session?.user.id ?? "guest")) throw new CartSessionError("Your sign-in status changed. Refresh your cart and try again.", 409);
    const jar = await cookies();
    const saved = z.object({ id: cartId }).safeParse(unsealCart(jar.get(cookieName)?.value ?? ""));
    const saveGuest = (id: string | null) => jar.set(cookieName, id ? sealCart({ id }) : "", {
      httpOnly: true, secure: request.nextUrl.protocol === "https:" || expectedOrigin.startsWith("https:"), sameSite: "lax", path: "/", maxAge: id ? 60 * 60 * 24 * 30 : 0,
    });
    const accountCookieName = (id: string) => `bdmr-account-cart-${createHash("sha256").update(id).digest("hex").slice(0, 16)}`;
    let customer;
    if (session) {
      let token: string;
      try {
        const account = await auth.api.getAccessToken({ body: { useAccountCookie: true }, headers: request.headers, returnHeaders: true });
        for (const cookie of account.headers.getSetCookie()) responseHeaders.append("Set-Cookie", cookie);
        token = account.response.accessToken;
        if (!token) throw new Error("Missing token");
      } catch {
        throw new CartSessionError("Your session has expired. Please sign in again.", 401);
      }
      const profile = await shopifyCommerceService.getCustomerProfile(token);
      customer = { store: customerCartStore(token, {
        read: (id) => unsealCart(jar.get(accountCookieName(id))?.value ?? ""),
        save: (record) => jar.set(accountCookieName(record.customerId), sealCart({ ...record, merged: record.merged.slice(-10) }), {
          httpOnly: true, secure: request.nextUrl.protocol === "https:" || expectedOrigin.startsWith("https:"), sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
        }),
      }), buyer: { customerAccessToken: token, email: profile.emailAddress, countryCode: resolveShopperCountryCode(request.headers, profile.defaultAddress?.countryCode) } };
    }
    const storefront = createStorefrontCommerceService(createCartGraphQL(request.headers));
    const result = await runCartSession(input, {
      storefront,
      guestId: saved.success ? saved.data.id : null,
      guestBuyer: { countryCode: resolveShopperCountryCode(request.headers) },
      saveGuest,
      customer,
    });
    return Response.json(result, { headers: responseHeaders });
  } catch (error) {
    const status = error instanceof CartSessionError ? error.status : error instanceof z.ZodError || error instanceof SyntaxError || error instanceof CartMutationError ? 400 : 502;
    const message = error instanceof CartSessionError || error instanceof CartMutationError ? error.message : status === 400 ? "Please check the product and quantity and try again." : "Your cart is temporarily unavailable. Please try again.";
    return Response.json({ error: message }, { status, headers: responseHeaders });
  }
}
