import {NextResponse} from "next/server";
import Stripe from "stripe";

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({error:"Checkout is not configured yet. The site owner must add the Stripe secret key in Vercel."},{status:503});
  }
  try {
    const stripe = new Stripe(secretKey);
    const origin = new URL(request.url).origin;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{quantity:1,price_data:{currency:"usd",unit_amount:25000,product_data:{name:"SocialBoost AI — Starter Package",description:"12 social post concepts and graphics, 12 captions, a 30-day content calendar, and 5 campaign ideas."}}}],
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#pricing`,
      metadata:{package:"starter",price_usd:"250"},
    });
    return NextResponse.json({url:session.url});
  } catch (error) {
    console.error("Stripe checkout error",error);
    return NextResponse.json({error:"Unable to create checkout session. Please try again."},{status:500});
  }
}
