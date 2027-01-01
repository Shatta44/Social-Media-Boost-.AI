import {NextResponse} from "next/server";
import Stripe from "stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const sessionId = new URL(request.url).searchParams.get("session_id") || "";
    if (!sessionId.startsWith("cs_")) return NextResponse.json({error:"A valid paid customer session is required."},{status:400});
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const packageId = session.metadata?.package_id;
    if (session.payment_status !== "paid" || !packageId || session.currency !== "usd" || session.amount_total !== 25000) return NextResponse.json({error:"A confirmed SocialBoost AI package payment is required."},{status:403});
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !supabaseKey) throw new Error("Social account storage is not configured.");
    const readUrl = new URL("/rest/v1/social_connections", supabaseUrl);
    readUrl.searchParams.set("package_id", "eq." + packageId);
    readUrl.searchParams.set("provider", "eq.meta");
    readUrl.searchParams.set("select", "status,expires_at,updated_at");
    readUrl.searchParams.set("limit", "1");
    const response = await fetch(readUrl, {headers:{apikey:supabaseKey,Authorization:"Bearer " + supabaseKey},cache:"no-store",signal:AbortSignal.timeout(12000)});
    if (!response.ok) { const details = (await response.text()).slice(0, 1200); console.error("Meta connection status Supabase response", response.status, details); throw new Error("Unable to read the saved social connection (Supabase HTTP " + response.status + ")."); }
    const rows = await response.json();
    const row = Array.isArray(rows) ? rows[0] : null;
    return NextResponse.json({connected:row?.status === "authorized",status:row?.status || "not_connected",expires_at:row?.expires_at || null,updated_at:row?.updated_at || null});
  } catch (error) {
    console.error("Meta connection status failed", error);
    return NextResponse.json({error:"Unable to check the Meta connection right now."},{status:503});
  }
}
