import {NextResponse} from "next/server";
import Stripe from "stripe";
import {encryptMetaToken, metaRedirectUri, requiredEnv, verifyMetaState} from "@/lib/meta-oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function finishUrl(status: "connected" | "error", message: string, sessionId?: string) {
  const url = new URL("/checkout/success", process.env.NEXT_PUBLIC_APP_URL || "https://social-media-boost-ai.vercel.app");
  if (sessionId) url.searchParams.set("session_id", sessionId);
  url.searchParams.set("social", status);
  url.searchParams.set("social_message", message);
  return url;
}

export async function GET(request: Request) {
  const incoming = new URL(request.url);
  const providerError = incoming.searchParams.get("error");
  if (providerError) {
    try {
      const {sessionId} = verifyMetaState(incoming.searchParams.get("state") || "");
      return NextResponse.redirect(finishUrl("error", "Facebook authorization was cancelled or denied.", sessionId));
    } catch {
      return NextResponse.redirect(finishUrl("error", "Facebook authorization was cancelled or denied."));
    }
  }

  let customerSessionId = "";
  try {
    const code = incoming.searchParams.get("code") || "";
    const state = incoming.searchParams.get("state") || "";
    if (!code || !state) return NextResponse.redirect(finishUrl("error", "Facebook did not return an authorization code.", customerSessionId));

    const {packageId, sessionId} = verifyMetaState(state);
    customerSessionId = sessionId;
    const stripe = new Stripe(requiredEnv("STRIPE_SECRET_KEY"));
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid" || session.metadata?.package_id !== packageId ||
        session.currency !== "usd" || session.amount_total !== 25000) {
      return NextResponse.redirect(finishUrl("error", "The customer package could not be verified.", customerSessionId));
    }

    const appId = requiredEnv("META_APP_ID");
    const appSecret = requiredEnv("META_APP_SECRET");
    const graphVersion = process.env.META_GRAPH_API_VERSION || "v24.0";
    const tokenUrl = new URL(`https://graph.facebook.com/${graphVersion}/oauth/access_token`);
    tokenUrl.searchParams.set("client_id", appId);
    tokenUrl.searchParams.set("client_secret", appSecret);
    tokenUrl.searchParams.set("redirect_uri", metaRedirectUri());
    tokenUrl.searchParams.set("code", code);

    const tokenResponse = await fetch(tokenUrl, {cache: "no-store", signal: AbortSignal.timeout(15000)});
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || typeof tokenData.access_token !== "string") {
      console.error("Meta token exchange failed", tokenResponse.status, tokenData.error?.type || "unknown");
      return NextResponse.redirect(finishUrl("error", "Facebook authorization could not be completed.", customerSessionId));
    }

    const supabaseUrl = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
    const supabaseKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
    const record = {
      package_id: packageId,
      provider: "meta",
      encrypted_access_token: encryptMetaToken(tokenData.access_token),
      token_type: typeof tokenData.token_type === "string" ? tokenData.token_type : "bearer",
      expires_at: typeof tokenData.expires_in === "number" ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString() : null,
      status: "authorized",
      updated_at: new Date().toISOString()
    };
    const saveUrl = new URL("/rest/v1/social_connections", supabaseUrl);
    saveUrl.searchParams.set("on_conflict", "package_id,provider");
    const save = await fetch(saveUrl, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify(record),
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    });
    if (!save.ok) {
      console.error("Meta connection save failed", save.status, (await save.text()).slice(0, 1000));
      return NextResponse.redirect(finishUrl("error", "Authorization succeeded, but secure storage is not ready.", customerSessionId));
    }

    return NextResponse.redirect(finishUrl("connected", "Facebook authorization completed. Account discovery is the next step.", sessionId));
  } catch (error) {
    console.error("Meta OAuth callback failed", error);
    return NextResponse.redirect(finishUrl("error", "The Facebook connection could not be completed.", customerSessionId));
  }
}
