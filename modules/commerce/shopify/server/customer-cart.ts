import "server-only";
import { z } from "zod";
import { customerGraphQL } from "./client";
import { CUSTOMER_CART_QUERY, CUSTOMER_CART_SET } from "../graphql/operations";
import { sealCart, unsealCart } from "./cart-seal";
import { CartSessionError, type CustomerCartRecord } from "./cart-session";

const recordSchema = z.object({ customerId: z.string(), cartId: z.string(), merged: z.array(z.string()).default([]) });

function identifier() {
  return { namespace: process.env.SHOPIFY_CUSTOMER_CART_NAMESPACE || "bdmr", key: process.env.SHOPIFY_CUSTOMER_CART_KEY || "active_cart" };
}

type LocalCartStore = {
  read(customerId: string): unknown;
  save(record: CustomerCartRecord): void;
};

export function customerCartStore(token: string, local?: LocalCartStore) {
  let deviceOnly = false;
  let recoveryCartId: string | null = null;
  return {
    get deviceOnly() { return deviceOnly; },
    get recoveryCartId() { return recoveryCartId; },
    async read(attempt = 0): Promise<CustomerCartRecord> {
      const { customer } = await customerGraphQL<{ customer: { id: string; metafield: { value: string; compareDigest: string } | null } | null }>(token, CUSTOMER_CART_QUERY, identifier());
      if (!customer) throw new CartSessionError("Please sign in again to restore your cart.", 401);
      let saved: z.infer<typeof recordSchema> | null = null;
      if (customer.metafield) {
        const parsed = recordSchema.safeParse(unsealCart(customer.metafield.value));
        if (!parsed.success || parsed.data.customerId !== customer.id) {
          throw new CartSessionError("Your saved cart could not be restored. Please contact the store for help.", 409);
        }
        saved = parsed.data;
      }
      const fallback = recordSchema.safeParse(local?.read(customer.id));
      const localRecord = fallback.success && fallback.data.customerId === customer.id ? fallback.data : null;
      recoveryCartId = saved && localRecord && saved.cartId !== localRecord.cartId ? localRecord.cartId : null;
      const record = { customerId: customer.id, cartId: saved?.cartId ?? localRecord?.cartId ?? null, merged: saved?.merged ?? localRecord?.merged ?? [], digest: customer.metafield?.compareDigest ?? null };
      // Promote an existing browser cart once the merchant enables the metafield.
      if (!saved && localRecord) {
        if (!await this.save(record)) {
          if (attempt >= 3) throw new CartSessionError("Your cart changed on another device. Please try again.", 409);
          return this.read(attempt + 1);
        }
      }
      return record;
    },
    async save(record: CustomerCartRecord): Promise<boolean> {
      const { metafieldsSet } = await customerGraphQL<{ metafieldsSet: { userErrors: Array<{ code: string }>; metafields: Array<{ compareDigest: string }> | null } }>(token, CUSTOMER_CART_SET, {
        metafields: [{ ...identifier(), ownerId: record.customerId, type: "single_line_text_field", compareDigest: record.digest,
          value: sealCart({ customerId: record.customerId, cartId: record.cartId, merged: record.merged.slice(-50) }) }],
      });
      if (metafieldsSet.userErrors.some((error) => ["STALE_OBJECT", "INVALID_COMPARE_DIGEST"].includes(error.code))) return false;
      if (metafieldsSet.userErrors.length || !metafieldsSet.metafields?.length) {
        if (!local) throw new CartSessionError("Your account cart could not be saved. Please try again.", 503);
        // Shopify can reject metafieldsSet until the definition/access is configured.
        // Keep authenticated shopping usable without claiming cross-device persistence.
        console.warn("Shopify customer cart persistence rejected", {
          ...identifier(), codes: metafieldsSet.userErrors.map((error) => error.code),
        });
        local.save(record);
        deviceOnly = true;
        return true;
      }
      record.digest = metafieldsSet.metafields[0].compareDigest;
      local?.save(record);
      deviceOnly = false;
      return true;
    },
  };
}
