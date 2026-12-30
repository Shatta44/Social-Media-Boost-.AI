import {NextResponse} from "next/server";
import Stripe from "stripe";

export const maxDuration = 60;

async function loadPaidPackage(sessionId:string) {
  const stripeKey=process.env.STRIPE_SECRET_KEY;
  const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!stripeKey||!supabaseUrl||!supabaseKey) throw new Error("Customer studio is not configured.");
  const stripe=new Stripe(stripeKey);
  const session=await stripe.checkout.sessions.retrieve(sessionId);
  const packageId=session.metadata?.package_id;
  if(session.payment_status!=="paid" || !packageId || session.currency!=="usd" || session.amount_total!==25000) {
    return {error:"A confirmed $250 package payment is required.",status:403 as const};
  }

  // Stripe's verified paid session is authoritative. This also recovers from a delayed webhook.
  const updateUrl=new URL("/rest/v1/customer_packages",supabaseUrl);
  updateUrl.searchParams.set("id",`eq.${packageId}`);
  updateUrl.searchParams.set("stripe_session_id",`eq.${session.id}`);
  const update=await fetch(updateUrl,{
    method:"PATCH",
    headers:{apikey:supabaseKey,Authorization:`Bearer ${supabaseKey}`,"Content-Type":"application/json",Prefer:"return=minimal"},
    body:JSON.stringify({payment_status:"paid",package_status:"paid"}),
    cache:"no-store"
  });
  if(!update.ok) throw new Error("Unable to unlock your package.");

  const readUrl=new URL("/rest/v1/customer_packages",supabaseUrl);
  readUrl.searchParams.set("id",`eq.${packageId}`);
  readUrl.searchParams.set("stripe_session_id",`eq.${session.id}`);
  readUrl.searchParams.set("select","id,business_name,business_description,industry,email,website,social_links,target_audience,services,brand_voice,content_goals,special_offer,generated_content,payment_status,package_status");
  const read=await fetch(readUrl,{headers:{apikey:supabaseKey,Authorization:`Bearer ${supabaseKey}`},cache:"no-store"});
  if(!read.ok) throw new Error("Unable to load your purchased package.");
  const rows=await read.json();
  const pkg=Array.isArray(rows)?rows[0]:null;
  if(!pkg) return {error:"We couldn't find the package attached to this payment.",status:404 as const};
  return {pkg};
}

export async function GET(request:Request) {
  try {
    const sessionId=new URL(request.url).searchParams.get("session_id")||"";
    if(!sessionId) return NextResponse.json({error:"Missing payment session."},{status:400});
    const result=await loadPaidPackage(sessionId);
    if("error" in result) return NextResponse.json({error:result.error},{status:result.status});
    return NextResponse.json({package:result.pkg});
  } catch(error) {
    console.error("Customer dashboard package load failed",error);
    return NextResponse.json({error:"We couldn't load your package yet. Please refresh in a moment."},{status:500});
  }
}

export async function POST(request: Request) {
  try {
    const {session_id,message}=await request.json() as {session_id?:unknown;message?:unknown};
    if(typeof session_id!=="string" || typeof message!=="string" || !message.trim()) return NextResponse.json({error:"A payment session and request are required."},{status:400});
    if(message.length>5000) return NextResponse.json({error:"Please keep each request under 5,000 characters."},{status:400});
    const geminiKey=process.env.GEMINI_API_KEY;
    if(!geminiKey) return NextResponse.json({error:"The AI assistant is not configured yet."},{status:503});

    const result=await loadPaidPackage(session_id);
    if("error" in result) return NextResponse.json({error:result.error},{status:result.status});
    const pkg=result.pkg;
    const prompt=`You are SocialBoost AI's implementation assistant. Help the paying customer put their purchased social-media package into action. Use their package and business context. Give practical, clear, step-by-step help; create requested captions, content edits, campaign plans, checklists, posting instructions, creative briefs, and schedules. Ask only for essential missing information. Never claim to have published, scheduled, purchased ads, accessed an account, or completed an external action unless an authorized integration actually did so. For actions requiring social-platform account access, explain the required customer authorization. Do not invent business facts, testimonials, offers, results, or guarantees.

Business and purchased package:
${JSON.stringify(pkg)}

Customer request:
${message.trim()}`;
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",{
      method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":geminiKey},
      body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{temperature:0.65,maxOutputTokens:2500}}),
      cache:"no-store",signal:AbortSignal.timeout(45000)
    });
    if(!response.ok){console.error("Implementation assistant Gemini error",response.status,(await response.text()).slice(0,1000));return NextResponse.json({error:"The assistant is busy right now. Please try again shortly."},{status:503});}
    const data=await response.json();
    const answer=data.candidates?.[0]?.content?.parts?.map((p:{text?:string})=>p.text||"").join("");
    if(!answer)return NextResponse.json({error:"The assistant did not return a response. Please try again."},{status:502});
    return NextResponse.json({answer});
  } catch(error) {
    console.error("Implementation assistant failed",error);
    return NextResponse.json({error:"Something went wrong. Please try again."},{status:500});
  }
}
