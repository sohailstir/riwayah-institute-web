import type { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { fail } from "@/lib/api";
import { isAccountsEnabled } from "@/lib/integrations";

/** Auth.js endpoints, available only when AUTH_SECRET and MONGODB_URI are configured. */

export const runtime = "nodejs";

const disabled = () => fail(503, "accounts-disabled", "Accounts are not enabled on this deployment yet.");

export async function GET(request: NextRequest) {
  return isAccountsEnabled() ? handlers.GET(request) : disabled();
}

export async function POST(request: NextRequest) {
  return isAccountsEnabled() ? handlers.POST(request) : disabled();
}
