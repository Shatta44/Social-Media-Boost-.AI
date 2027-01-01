import {NextResponse} from "next/server";
import Stripe from "stripe";
import {metaRedirectUri, requiredEnv, signMetaState} from "@/lib/meta-oauth";
import {STARTER_PRICE_CENTS} from "@/lib/pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const sessionId = url.searchParams.get("session_id") || "";
    if (!sessionId.startsWith("cs_")) {
      return NextResponse.json({error: "A valid paid customer session is required."}, {status: 400});
    }

    const stripe = new Stripe(requiredEnv("STRIPE_SECRET_KEY"));
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const packageId = session.metadata?.package_id;
    if (session.payment_status !== "paid" || !packageId || session.currency !== "usd" || session.amount_total !== STARTER_PRICE_CENTS) {
      return NextResponse.json({error: "A confirmed SocialBoost AI package payment is required."}, {status: 403});
    }

    const appId = requiredEnv("META_APP_ID");
    const configId = requiredEnv("META_LOGIN_CONFIG_ID");
    const state = signMetaState({packageId, sessionId, issuedAt: Date.now(), nonce: crypto.randomUUID()});
    const authUrl = new URL("https://www.facebook.com/v24.0/dialog/oauth");
    authUrl.searchParams.set("client_id", appId);
    authUrl.searchParams.set("redirect_uri", metaRedirectUri());
    authUrl.searchParams.set("config_id", configId);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("state", state);
    authUrl.searchParams.set("override_default_response_type", "true");

    return NextResponse.redirect(authUrl);
  } catch (error) {
    console.error("Meta OAuth start failed", error);
    return NextResponse.json({error: "Facebook connection is not configured yet. Please try again later."}, {status: 503});
  }
}
