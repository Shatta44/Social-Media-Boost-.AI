import {NextResponse} from "next/server";
import Stripe from "stripe";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const {session_id,message} = await request.json() as {session_id?:unknown;message?:unknown};
    if (typeof session_id!=="string" || typeof message!=="string" || !message.trim()) {
      return NextResponse.json({error:"A payment session and request are required."},{status:400});
    }
    if (message.length>5000) return NextResponse.json({error:"Please keep each request under 5,000 characters."},{status:400});

    const stripeKey=process.env.STRIPE_SECRET_KEY;
    const geminiKey=process.env.GEMINI_API_KEY;
    const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
    if(!stripeKey||!geminiKey||!supabaseUrl||!supabaseKey) return NextResponse.json({error:"The implementation assistant is not configured yet."},{status:503});

    const stripe=new Stripe(stripeKey);
    const session=await stripe.checkout.sessions.retrieve(session_id);
    const packageId=session.metadata?.package_id;
    if(session.payment_status!=="paid" || !packageId || session.currency!=="usd" || session.amount_total!==25000) {
      return NextResponse.json({error:"A confirmed $250 package payment is required to use the assistant."},{status:403});
    }

    const url=new URL("/rest/v1/customer_packages",supabaseUrl);
    url.searchParams.set("id",`eq.${packageId}`);
    url.searchParams.set("stripe_session_id",`eq.${session.id}`);
    url.searchParams.set("select","business_name,business_description,industry,target_audience,services,brand_voice,content_goals,special_offer,generated_content,payment_status,package_status");
    const saved=await fetch(url,{headers:{apikey:supabaseKey,Authorization:`Bearer ${supabaseKey}`},cache:"no-store"});
    if(!saved.ok){console.error("Assistant package lookup failed",saved.status,await saved.text());return NextResponse.json({error:"We couldn't load your paid package."},{status:502});}
    const rows=await saved.json();
    const pkg=Array.isArray(rows)?rows[0]:null;
    if(!pkg || pkg.payment_status!=="paid" || pkg.package_status!=="paid") return NextResponse.json({error:"Your package is still being unlocked. Please wait a moment and try again."},{status:409});

    const prompt=`You are SocialBoost AI's implementation assistant. Help the paying customer put their purchased social-media package into action. Use their package and business context. Give practical, clear, step-by-step help; create requested captions, content edits, campaign plans, checklists, posting instructions, creative briefs, and schedules. Ask only for essential missing information. Never claim to have published, scheduled, purchased ads, accessed an account, or completed an external action unless an authorized integration actually did so. For actions requiring Instagram, Facebook, TikTok or other account access, explain the required customer authorization and provide instructions. Do not invent business facts, testimonials, offers, results, or guarantees.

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
