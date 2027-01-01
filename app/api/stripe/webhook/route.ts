import {NextResponse} from "next/server";
import Stripe from "stripe";
import {STARTER_PRICE_CENTS} from "@/lib/pricing";

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secretKey || !webhookSecret || !supabaseUrl || !supabaseKey) {
    return NextResponse.json({error:"Payment confirmation is not configured."},{status:503});
  }

  const stripe = new Stripe(secretKey);
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({error:"Missing Stripe signature."},{status:400});

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    event = stripe.webhooks.constructEvent(rawBody,signature,webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed",error);
    return NextResponse.json({error:"Invalid webhook signature."},{status:400});
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    const packageId = session.metadata?.package_id;
    const isPaid = session.payment_status === "paid";
    if (!packageId || !isPaid || session.currency !== "usd" || session.amount_total !== STARTER_PRICE_CENTS) {
      console.error("Stripe session did not meet package payment requirements",{
        packageId,paymentStatus:session.payment_status,currency:session.currency,amountTotal:session.amount_total
      });
      return NextResponse.json({received:true,ignored:true});
    }

    const updateUrl = new URL("/rest/v1/customer_packages",supabaseUrl);
    updateUrl.searchParams.set("id",`eq.${packageId}`);
    updateUrl.searchParams.set("stripe_session_id",`eq.${session.id}`);
    const response = await fetch(updateUrl,{
      method:"PATCH",
      headers:{apikey:supabaseKey,Authorization:`Bearer ${supabaseKey}`,"Content-Type":"application/json",Prefer:"return=minimal"},
      body:JSON.stringify({payment_status:"paid",package_status:"paid"}),
      cache:"no-store"
    });
    if (!response.ok) {
      console.error("Could not unlock paid package",response.status,await response.text());
      return NextResponse.json({error:"Could not update paid package."},{status:500});
    }
  }
  return NextResponse.json({received:true});
}
