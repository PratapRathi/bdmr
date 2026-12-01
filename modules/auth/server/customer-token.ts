import "server-only";
import { headers } from "next/headers";
import { auth } from "@/modules/auth/server/auth";

export async function getAuthenticatedCustomerToken(requestHeaders?: Headers): Promise<string | null> {
  const request = requestHeaders ?? await headers();
  const session = await auth.api.getSession({ headers: request });
  if (!session) return null;
  try {
    const account = await auth.api.getAccessToken({ body: { useAccountCookie: true }, headers: request });
    return account.accessToken || null;
  } catch {
    return null;
  }
}
