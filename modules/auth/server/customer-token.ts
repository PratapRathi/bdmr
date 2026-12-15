import "server-only";
import { headers } from "next/headers";
import { auth } from "@/modules/auth/server/auth";

export type AuthenticatedCustomerContext = { token: string; userId: string };

export async function getAuthenticatedCustomerContext(requestHeaders?: Headers): Promise<AuthenticatedCustomerContext | null> {
  const request = requestHeaders ?? await headers();
  const session = await auth.api.getSession({ headers: request });
  if (!session) return null;
  try {
    const account = await auth.api.getAccessToken({ body: { useAccountCookie: true }, headers: request });
    return account.accessToken ? { token: account.accessToken, userId: session.user.id } : null;
  } catch {
    return null;
  }
}

export async function getAuthenticatedCustomerToken(requestHeaders?: Headers): Promise<string | null> {
  return (await getAuthenticatedCustomerContext(requestHeaders))?.token ?? null;
}
