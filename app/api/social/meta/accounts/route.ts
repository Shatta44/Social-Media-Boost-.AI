import {NextResponse} from "next/server";
import Stripe from "stripe";
import {decryptMetaToken, requiredEnv} from "@/lib/meta-oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type MetaPage = {id?:string;name?:string;instagram_business_account?:{id?:string;username?:string}|null;tasks?:string[]};

export async function GET(request: Request) {
  try {
    const sessionId = new URL(request.url).searchParams.get("session_id") || "";
    if (!sessionId.startsWith("cs_")) return NextResponse.json({error:"A valid paid customer session is required."},{status:400});
    const stripe = new Stripe(requiredEnv("STRIPE_SECRET_KEY"));
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const packageId = session.metadata?.package_id;
    if (session.payment_status !== "paid" || !packageId || session.currency !== "usd" || session.amount_total !== 25000) return NextResponse.json({error:"A confirmed SocialBoost AI package payment is required."},{status:403});
    const supabaseUrl = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
    const supabaseKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
    const readUrl = new URL("/rest/v1/social_connections", supabaseUrl);
    readUrl.searchParams.set("package_id", "eq." + packageId);
    readUrl.searchParams.set("provider", "eq.meta");
    readUrl.searchParams.set("select", "encrypted_access_token,status");
    readUrl.searchParams.set("limit", "1");
    const saved = await fetch(readUrl,{headers:{apikey:supabaseKey,Authorization:"Bearer "+supabaseKey},cache:"no-store",signal:AbortSignal.timeout(12000)});
    if (!saved.ok) { const details=(await saved.text()).slice(0,800); console.error("Meta accounts database read failed",saved.status,details); return NextResponse.json({error:"We could not load the saved Meta authorization."},{status:503}); }
    const rows = await saved.json();
    const connection = Array.isArray(rows) ? rows[0] : null;
    if (!connection || connection.status !== "authorized" || typeof connection.encrypted_access_token !== "string") return NextResponse.json({error:"Connect Meta before discovering business accounts."},{status:409});
    const accessToken = decryptMetaToken(connection.encrypted_access_token);
    const graphVersion = process.env.META_GRAPH_API_VERSION || "v24.0";
    const graphUrl = new URL("https://graph.facebook.com/"+graphVersion+"/me/accounts");
    graphUrl.searchParams.set("fields","id,name,instagram_business_account{id,username},tasks");
    graphUrl.searchParams.set("limit","100");
    graphUrl.searchParams.set("access_token",accessToken);
    const graphResponse = await fetch(graphUrl,{cache:"no-store",signal:AbortSignal.timeout(15000)});
    const graphData = await graphResponse.json();
    if (!graphResponse.ok) { console.error("Meta account discovery failed",graphResponse.status,graphData?.error?.code,graphData?.error?.type,graphData?.error?.message); return NextResponse.json({error:graphData?.error?.message || "Meta could not return your business Pages. Check the permissions granted to the app."},{status:502}); }
    const pages = Array.isArray(graphData.data) ? (graphData.data as MetaPage[]).filter(page=>typeof page.id==="string" && typeof page.name==="string").map(page=>({id:page.id,name:page.name,tasks:Array.isArray(page.tasks)?page.tasks:[],instagram:page.instagram_business_account?.id?{id:page.instagram_business_account.id,username:page.instagram_business_account.username || null}:null})) : [];
    return NextResponse.json({pages,count:pages.length});
  } catch (error) {
    console.error("Meta account discovery route failed",error);
    return NextResponse.json({error:"Account discovery is temporarily unavailable. Please try again."},{status:503});
  }
}
