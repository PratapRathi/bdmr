import { NextRequest } from "next/server";
import { z } from "zod";
import { getAuthenticatedCustomerToken } from "@/modules/auth/server/customer-token";
import { ShopifyApiError } from "@/modules/commerce/shopify/server/client";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";

const positiveInt = z.coerce.number().int().min(1).max(100).default(20);
const profileUpdateBody = z.object({
  addressId: z.string().min(1).nullable(),
  firstName: z.string().trim().max(255),
  lastName: z.string().trim().max(255),
  address: z.object({
    address1: z.string().trim().min(1).max(255),
    address2: z.string().trim().max(255),
    city: z.string().trim().min(1).max(255),
    zoneCode: z.string().trim().toUpperCase().max(32),
    countryCode: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/),
    zip: z.string().trim().max(32),
    phoneNumber: z.string().trim().max(64),
  }),
});
const cartBody = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), variantId: z.string().min(1), quantity: positiveInt }),
  z.object({ action: z.literal("add"), cartId: z.string().min(1), lines: z.array(z.object({ merchandiseId: z.string().min(1), quantity: positiveInt })).min(1) }),
  z.object({ action: z.literal("update"), cartId: z.string().min(1), lines: z.array(z.object({ id: z.string().min(1), quantity: positiveInt })).min(1) }),
  z.object({ action: z.literal("remove"), cartId: z.string().min(1), lineIds: z.array(z.string().min(1)).min(1) }),
]);

function fail(error: unknown) {
  const status = error instanceof ShopifyApiError ? error.status : 400;
  const message = error instanceof ShopifyApiError && error.status === 503 ? error.message : "Commerce request could not be completed";
  return Response.json({ error: message }, { status });
}

type CommerceRouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: CommerceRouteContext) {
  try {
    const { path } = await context.params;
    const [resource, identifier] = path;
    const params = request.nextUrl.searchParams;
    const first = positiveInt.parse(params.get("first") ?? undefined);
    const after = params.get("after") ?? undefined;

    if (resource === "products" && identifier) return Response.json(await shopifyCommerceService.getProduct(identifier));
    if (resource === "products") return Response.json(await shopifyCommerceService.listProducts({ first, after }));
    if (resource === "collections" && identifier) return Response.json(await shopifyCommerceService.getCollection(identifier, first, after));
    if (resource === "collections") return Response.json(await shopifyCommerceService.listCollections({ first, after }));
    if (resource === "search") {
      const query = z.string().trim().min(1).max(120).parse(params.get("q"));
      return Response.json(await shopifyCommerceService.searchProducts(query, first));
    }
    if (resource === "cart") {
      const id = z.string().min(1).parse(params.get("id"));
      return Response.json(await shopifyCommerceService.getCart(id));
    }
    if (resource === "customer") {
      const token = await getAuthenticatedCustomerToken(request.headers);
      if (!token) return Response.json({ error: "Authentication required" }, { status: 401 });
      if (identifier === "profile") return Response.json(await shopifyCommerceService.getCustomerProfile(token));
      if (identifier === "orders") return Response.json(await shopifyCommerceService.getCustomerOrders(token, first, after));
      if (identifier === "addresses") return Response.json(await shopifyCommerceService.getCustomerAddresses(token, first, after));
    }
    return Response.json({ error: "Commerce resource not found" }, { status: 404 });
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: NextRequest, context: CommerceRouteContext) {
  try {
    const { path } = await context.params;
    if (path[0] !== "cart") return Response.json({ error: "Commerce resource not found" }, { status: 404 });
    const input = cartBody.parse(await request.json());
    if (input.action === "create") return Response.json(await shopifyCommerceService.createCart(input.variantId, input.quantity));
    if (input.action === "add") return Response.json(await shopifyCommerceService.addCartLines(input.cartId, input.lines));
    if (input.action === "update") return Response.json(await shopifyCommerceService.updateCartLines(input.cartId, input.lines));
    return Response.json(await shopifyCommerceService.removeCartLines(input.cartId, input.lineIds));
  } catch (error) {
    return fail(error);
  }
}

export async function PATCH(request: NextRequest, context: CommerceRouteContext) {
  try {
    const { path } = await context.params;
    if (path[0] !== "customer" || path[1] !== "profile" || path.length !== 2) {
      return Response.json({ error: "Commerce resource not found" }, { status: 404 });
    }

    const token = await getAuthenticatedCustomerToken(request.headers);
    if (!token) return Response.json({ error: "Authentication required" }, { status: 401 });

    const parsed = profileUpdateBody.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json({ error: "Profile details are invalid", issues: parsed.error.flatten() }, { status: 400 });
    }

    const result = await shopifyCommerceService.updateCustomerProfile(token, parsed.data);
    return Response.json(result);
  } catch (error) {
    return fail(error);
  }
}
