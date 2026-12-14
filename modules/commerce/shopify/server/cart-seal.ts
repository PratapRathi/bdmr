import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

function key() {
  const secret = process.env.BETTER_AUTH_SECRET || (process.env.NODE_ENV !== "production" ? "bdmr-development-only-secret-change-this-32-chars" : "");
  if (!secret) throw new Error("Cart encryption requires BETTER_AUTH_SECRET");
  return createHash("sha256").update(`bdmr-cart-v1:${process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN}:${secret}`).digest();
}

export function sealCart(value: unknown) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

export function unsealCart(value: string): unknown {
  try {
    const data = Buffer.from(value, "base64url");
    const cipher = createDecipheriv("aes-256-gcm", key(), data.subarray(0, 12));
    cipher.setAuthTag(data.subarray(12, 28));
    return JSON.parse(Buffer.concat([cipher.update(data.subarray(28)), cipher.final()]).toString("utf8"));
  } catch {
    return null;
  }
}
