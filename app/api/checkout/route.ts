import {NextResponse} from "next/server";
import Stripe from "stripe";
import {STARTER_PRICE_CENTS,STARTER_PRICE_USD} from "@/lib/pricing";

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secretKey || !supabaseUrl || !supabaseKey) {
    return NextResponse.json({error:"Checkout is not configured yet."},{status:503});
  }

  if (process.env.VERCEL_ENV === "production" && !secretKey.startsWith("sk_live_")) {
    return NextResponse.json({error:"Live payments are not enabled yet. Configure the live Stripe secret key in Vercel."},{status:503});
  }

  try {
    const body = await request.json() as {package_id?:unknown};
    const packageId = typeof body.package_id === "string" ? body.package_id.trim() : "";
    if (!packageId) return NextResponse.json({error:"A valid package is required."},{status:400});

    const packageUrl = new URL("/rest/v1/customer_packages",supabaseUrl);
    packageUrl.searchParams.set("id",`eq.${packageId}`);
    packageUrl.searchParams.set("select","id,email,package_status,payment_status");
    const packageResponse = await fetch(packageUrl,{
      headers:{apikey:supabaseKey,Authorization:`Bearer ${supabaseKey}`},
      cache:"no-store"
    });
    if (!packageResponse.ok) {
      console.error("Package lookup failed",packageResponse.status,await packageResponse.text());
      return NextResponse.json({error:"We couldn't verify this package. Please refresh and try again."},{status:502});
    }
    const rows = await packageResponse.json();
    const customerPackage = Array.isArray(rows) ? rows[0] : null;
    if (!customerPackage || customerPackage.package_status !== "preview_ready" || customerPackage.payment_status === "paid") {
      return NextResponse.json({error:"This package is not available for checkout."},{status:409});
    }

    const stripe = new Stripe(secretKey);
    const origin = new URL(request.url).origin;
    const session = await stripe.checkout.sessions.create({
      mode:"payment",
      line_items:[{quantity:1,price_data:{currency:"usd",unit_amount:STARTER_PRICE_CENTS,product_data:{name:"SocialBoost AI — Starter Package",description:"12 social post concepts and graphics, 12 captions, a 30-day content calendar, and 5 campaign ideas."}}}],
      customer_email:typeof customerPackage.email==="string"?customerPackage.email:undefined,
      success_url:`${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:`${origin}/#start`,
      metadata:{package_id:packageId,package:"starter",price_usd:String(STARTER_PRICE_USD)}
    });

    const updateUrl = new URL("/rest/v1/customer_packages",supabaseUrl);
    updateUrl.searchParams.set("id",`eq.${packageId}`);
    const updateResponse = await fetch(updateUrl,{
      method:"PATCH",
      headers:{apikey:supabaseKey,Authorization:`Bearer ${supabaseKey}`,"Content-Type":"application/json",Prefer:"return=minimal"},
      body:JSON.stringify({stripe_session_id:session.id}),
      cache:"no-store"
    });
    if (!updateResponse.ok) {
      console.error("Could not attach Stripe session to package",updateResponse.status,await updateResponse.text());
      await stripe.checkout.sessions.expire(session.id).catch(()=>undefined);
      return NextResponse.json({error:"We couldn't link checkout to your package. Please try again."},{status:502});
    }
    return NextResponse.json({url:session.url});
  } catch (error) {
    console.error("Stripe checkout error",error);
    return NextResponse.json({error:"Unable to create checkout session. Please try again."},{status:500});
  }
}
