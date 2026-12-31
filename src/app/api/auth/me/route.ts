import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getAppMode, isPaymentGatewayConfigured, getCommunicationProviderStatus } from "@/lib/config";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  return NextResponse.json({
    user,
    mode: getAppMode(),
    integrations: {
      payments: isPaymentGatewayConfigured(),
      communication: getCommunicationProviderStatus(),
    },
  });
}
