import {NextResponse} from "next/server";

export async function POST(request:Request){
  try{
    const body=await request.json();
    const businessName=typeof body.business_name==="string"?body.business_name.trim():"";
    const email=typeof body.email==="string"?body.email.trim():"";
    const description=typeof body.business_description==="string"?body.business_description.trim():"";
    if(!businessName||!email||!description) return NextResponse.json({error:"Please complete your business name, email, and business description."},{status:400});
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({error:"Please enter a valid email address."},{status:400});
    const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if(!supabaseUrl||!supabaseKey) return NextResponse.json({error:"The customer form is not connected yet. Please try again later."},{status:503});
    const allowed=["contact_name","industry","website","social_links","target_audience","services","brand_voice","content_goals","special_offer"];
    const record:Record<string,string>={business_name:businessName,email,business_description:description};
    for(const key of allowed) if(typeof body[key]==="string") record[key]=body[key].trim();
    const result=await fetch(new URL("/rest/v1/customer_packages",supabaseUrl),{
      method:"POST",
      headers:{"Content-Type":"application/json","apikey":supabaseKey,"Authorization":`Bearer ${supabaseKey}`,"Prefer":"return=minimal"},
      body:JSON.stringify(record),
      cache:"no-store"
    });
    if(!result.ok){
      console.error("Supabase intake insert failed",result.status,await result.text());
      return NextResponse.json({error:"We couldn't save your details. Please try again in a moment."},{status:502});
    }
    return NextResponse.json({ok:true},{status:201});
  }catch(error){
    console.error("Intake submission failed",error);
    return NextResponse.json({error:"Something went wrong while submitting your details."},{status:500});
  }
}