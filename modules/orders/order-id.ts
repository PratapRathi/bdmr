const SHOPIFY_ORDER_GID = /^gid:\/\/shopify\/Order\/\d+$/;

export function encodeOrderRouteId(orderId: string) {
  if (!SHOPIFY_ORDER_GID.test(orderId)) throw new Error("Invalid Shopify order ID");
  return btoa(orderId).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeOrderRouteId(routeId: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(routeId)) return null;
  try {
    const base64 = routeId.replace(/-/g, "+").replace(/_/g, "/");
    const orderId = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
    return SHOPIFY_ORDER_GID.test(orderId) ? orderId : null;
  } catch {
    return null;
  }
}
