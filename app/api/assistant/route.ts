import {NextResponse} from "next/server";
import Stripe from "stripe";
import {STARTER_PRICE_CENTS,STARTER_PRICE_USD} from "@/lib/pricing";

export const maxDuration = 60;

async function loadPaidPackage(sessionId:string) {
  const stripeKey=process.env.STRIPE_SECRET_KEY;
  const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!stripeKey||!supabaseUrl||!supabaseKey) throw new Error("Customer studio is not configured.");
  const stripe=new Stripe(stripeKey);
  const session=await stripe.checkout.sessions.retrieve(sessionId);
  const packageId=session.metadata?.package_id;
  if(session.payment_status!=="paid" || !packageId || session.currency!=="usd" || session.amount_total!==STARTER_PRICE_CENTS) {
    return {error:"A confirmed ${STARTER_PRICE_USD} package payment is required.",status:403 as const};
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
    const {session_id,message,history}=await request.json() as {
      session_id?:unknown;
      message?:unknown;
      history?:unknown;
    };
    if(typeof session_id!=="string" || typeof message!=="string" || !message.trim()) return NextResponse.json({error:"A payment session and request are required."},{status:400});
    if(message.length>5000) return NextResponse.json({error:"Please keep each request under 5,000 characters."},{status:400});
    const geminiKey=process.env.GEMINI_API_KEY;
    if(!geminiKey) return NextResponse.json({error:"The AI assistant is not configured yet."},{status:503});

    const result=await loadPaidPackage(session_id);
    if("error" in result) return NextResponse.json({error:result.error},{status:result.status});
    const pkg=result.pkg;
    // Keep recent turns so follow-up questions have context without allowing oversized requests.
    const safeHistory=Array.isArray(history)?history.slice(-20).flatMap((turn)=>{
      if(!turn || typeof turn!=="object") return [];
      const item=turn as {role?:unknown;text?:unknown};
      if((item.role!=="user" && item.role!=="assistant") || typeof item.text!=="string" || !item.text.trim()) return [];
      return [{role:item.role==="assistant"?"model":"user",parts:[{text:item.text.slice(0,5000)}]}];
    }):[];
    const contents=safeHistory.length?safeHistory:[{role:"user" as const,parts:[{text:message.trim()}]}];
    const last=contents[contents.length-1];
    if(last.role!=="user" || !last.parts?.[0]?.text?.trim()) contents.push({role:"user",parts:[{text:message.trim()}]});
    const systemInstruction=`You are SocialBoost AI's friendly, capable conversational marketing assistant. You are speaking with a paying customer in an ongoing conversation. Remember and use the recent conversation history; understand references such as "that", "the second one", and follow-up requests without making the customer repeat themselves. Respond naturally and warmly, not like a rigid form. Ask one focused follow-up question only when needed. Help the customer use and improve their purchased social-media package: write and refine captions, create post variations, explain visuals, plan campaigns, develop posting schedules, and give practical marketing guidance. Tailor advice to the verified business profile and package below. Be honest, do not invent business facts, testimonials, offers, results, or guarantees. Never claim to publish, schedule, buy ads, access accounts, or complete external actions unless an authorized integration actually performed them. If an action needs social-platform access, explain that customer authorization is required.

Verified business and purchased package:
${JSON.stringify(pkg)}`;
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",{
      method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":geminiKey},
      body:JSON.stringify({systemInstruction:{parts:[{text:systemInstruction}]},contents,generationConfig:{temperature:0.75,maxOutputTokens:3000}}),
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
