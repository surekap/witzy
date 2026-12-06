import { getPracticeAccountProfile } from "@/lib/practice/service";
import { getPracticeSessionAccountId, setPracticeSession } from "@/lib/practice/session";
import { jsonError } from "@/lib/utils/http";

export const dynamic = "force-dynamic";

/* The signed-in practice account with its lifetime progress. Devices such as a family wall
   read it to show scores earned elsewhere. Each read renews the session cookie, so a device
   that checks regularly stays signed in. */
export async function GET() {
  const accountId = await getPracticeSessionAccountId();
  const account = accountId ? await getPracticeAccountProfile(accountId) : null;
  if (!accountId || !account) {
    return jsonError("Sign in to your Witzy account.", 401);
  }
  await setPracticeSession(accountId);
  return Response.json({ account }, { headers: { "Cache-Control": "no-store" } });
}
