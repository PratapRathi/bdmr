import { betterAuth } from "better-auth";
import { genericOAuth } from "better-auth/plugins";

const shopDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "").replace(/\/$/, "");
const clientId = process.env.SHOPIFY_CUSTOMER_CLIENT_ID;
const oauthPlugins =
  shopDomain && clientId
    ? [
        genericOAuth({
          config: [
            {
              providerId: "shopify-customer",
              name: "Shopify",
              discoveryUrl: `https://${shopDomain}/.well-known/openid-configuration`,
              clientId,
              tokenEndpointAuth: {
                method: "none",
              },
              scopes: ["openid", "email", "customer-account-api:full"],
              pkce: true,
              requireIdTokenVerification: true,
              authorizationUrlParams: { prompt: "login" },
            },
          ],
        }),
      ]
    : [];

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret:
    process.env.BETTER_AUTH_SECRET ||
    (process.env.NODE_ENV === "production" ? undefined : "bdmr-development-only-secret-change-this-32-chars"),
  plugins: oauthPlugins,
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    cookieCache: { enabled: true, maxAge: 60 * 60 * 24 * 7, strategy: "jwe", refreshCache: true },
  },
  account: { storeStateStrategy: "cookie", storeAccountCookie: true },
});

export const isShopifyAuthConfigured = Boolean(shopDomain && clientId);
