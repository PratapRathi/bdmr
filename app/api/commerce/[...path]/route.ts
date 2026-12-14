import { NextRequest } from "next/server";
import { handleCartRequest } from "@/modules/commerce/shopify/server/cart-route";
import { z } from "zod";
import { getAuthenticatedCustomerToken } from "@/modules/auth/server/customer-token";
import { ShopifyApiError } from "@/modules/commerce/shopify/server/client";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";
import { getShopperCountryCode } from "@/modules/commerce/shopify/server/shopper-context";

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

    if (resource === "products" || resource === "search" || (resource === "collections" && identifier)) {
      const countryCode = await getShopperCountryCode(request.headers);
      if (resource === "products" && identifier) return Response.json(await shopifyCommerceService.getProduct(identifier, countryCode));
      if (resource === "products") return Response.json(await shopifyCommerceService.listProducts({ first, after, countryCode }));
      if (resource === "collections" && identifier) return Response.json(await shopifyCommerceService.getCollection(identifier, first, after, countryCode));
      if (resource === "search") {
        const query = z.string().trim().min(1).max(120).parse(params.get("q"));
        return Response.json(await shopifyCommerceService.searchProducts(query, first, countryCode));
      }
    }
    if (resource === "collections") return Response.json(await shopifyCommerceService.listCollections({ first, after }));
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
  const { path } = await context.params;
  if (path.length === 1 && path[0] === "cart") return handleCartRequest(request);
  return Response.json({ error: "Commerce resource not found" }, { status: 404 });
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
