import {NextResponse} from "next/server";
import Stripe from "stripe";
import {decryptMetaToken,requiredEnv} from "@/lib/meta-oauth";
import {STARTER_PRICE_CENTS} from "@/lib/pricing";

export const runtime="nodejs";
export const dynamic="force-dynamic";

type MetaPage={id?:string;name?:string;access_token?:string;tasks?:string[]};

export async function POST(request:Request){
 try{
  const body=await request.json() as {session_id?:unknown;page_id?:unknown;message?:unknown};
  const sessionId=typeof body.session_id==="string"?body.session_id:"";
  const pageId=typeof body.page_id==="string"?body.page_id:"";
  const message=typeof body.message==="string"?body.message.trim():"";
  if(!sessionId.startsWith("cs_")||!pageId||!message)return NextResponse.json({error:"A paid customer session, selected Page, and post message are required."},{status:400});
  if(message.length>5000)return NextResponse.json({error:"The post must be 5,000 characters or fewer."},{status:400});

  const stripe=new Stripe(requiredEnv("STRIPE_SECRET_KEY"));
  const session=await stripe.checkout.sessions.retrieve(sessionId);
  const packageId=session.metadata?.package_id;
  if(session.payment_status!=="paid"||!packageId||session.currency!=="usd"||session.amount_total!==STARTER_PRICE_CENTS)return NextResponse.json({error:"A confirmed paid SocialBoost AI package is required."},{status:403});

  const supabaseUrl=requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const supabaseKey=requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  const readUrl=new URL("/rest/v1/social_connections",supabaseUrl);
  readUrl.searchParams.set("package_id","eq."+packageId);
  readUrl.searchParams.set("provider","eq.meta");
  readUrl.searchParams.set("select","encrypted_access_token,status");
  readUrl.searchParams.set("limit","1");
  const saved=await fetch(readUrl,{headers:{apikey:supabaseKey,Authorization:"Bearer "+supabaseKey},cache:"no-store",signal:AbortSignal.timeout(12000)});
  if(!saved.ok){console.error("Meta publish token read failed",saved.status,(await saved.text()).slice(0,700));return NextResponse.json({error:"The saved Meta connection could not be loaded."},{status:503});}
  const rows=await saved.json();
  const connection=Array.isArray(rows)?rows[0]:null;
  if(!connection||connection.status!=="authorized"||typeof connection.encrypted_access_token!=="string")return NextResponse.json({error:"Connect Meta before publishing."},{status:409});
  const userToken=decryptMetaToken(connection.encrypted_access_token);
  const version=process.env.META_GRAPH_API_VERSION||"v24.0";
  const listUrl=new URL("https://graph.facebook.com/"+version+"/me/accounts");
  listUrl.searchParams.set("fields","id,name,access_token,tasks");
  listUrl.searchParams.set("limit","100");
  listUrl.searchParams.set("access_token",userToken);
  const listResponse=await fetch(listUrl,{cache:"no-store",signal:AbortSignal.timeout(15000)});
  const listData=await listResponse.json();
  if(!listResponse.ok){console.error("Meta publish Page lookup failed",listResponse.status,listData?.error?.code,listData?.error?.message);return NextResponse.json({error:listData?.error?.message||"Meta could not verify the selected Page."},{status:502});}
  const page=(Array.isArray(listData.data)?listData.data as MetaPage[]:[]).find(item=>item.id===pageId);
  if(!page||typeof page.access_token!=="string")return NextResponse.json({error:"The selected Page is no longer available to this Meta authorization. Reconnect Meta and try again."},{status:403});
  if(Array.isArray(page.tasks)&&!page.tasks.includes("CREATE_CONTENT"))return NextResponse.json({error:"Your Meta account does not have the Create Content task for this Page. Grant the required Page permission and reconnect."},{status:403});
  const publishUrl=new URL("https://graph.facebook.com/"+version+"/"+encodeURIComponent(pageId)+"/feed");
  const form=new URLSearchParams({message,access_token:page.access_token});
  const publishResponse=await fetch(publishUrl,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:form.toString(),cache:"no-store",signal:AbortSignal.timeout(20000)});
  const publishData=await publishResponse.json();
  if(!publishResponse.ok||typeof publishData.id!=="string"){
   console.error("Meta Page publish failed",publishResponse.status,publishData?.error?.code,publishData?.error?.type,publishData?.error?.message);
   return NextResponse.json({error:publishData?.error?.message||"Meta rejected the post. Check the Page publishing permission and app access."},{status:502});
  }
  return NextResponse.json({id:publishData.id,page:{id:page.id,name:page.name}});
 }catch(error){
  console.error("Meta publish route failed",error);
  return NextResponse.json({error:"Publishing is temporarily unavailable. Please try again."},{status:503});
 }
}
