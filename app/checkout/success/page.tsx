"use client";

import {useState} from "react";

export default function CheckoutSuccess() {
  const [sessionId,setSessionId]=useState("");
  const [message,setMessage]=useState("");
  const [answer,setAnswer]=useState("");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);

  useState(()=>{
    if(typeof window!=="undefined") setSessionId(new URLSearchParams(window.location.search).get("session_id")||"");
    return undefined;
  });

  async function ask(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!sessionId||!message.trim())return;
    setLoading(true);setError("");setAnswer("");
    try{
      const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:sessionId,message})});
      const data=await response.json() as {answer?:string;error?:string};
      if(!response.ok||!data.answer)throw new Error(data.error||"The assistant could not respond.");
      setAnswer(data.answer);setMessage("");
    }catch(err){setError(err instanceof Error?err.message:"Please try again.");}
    finally{setLoading(false);}
  }

  return (
    <main style={{minHeight:"100vh",padding:"36px 18px",background:"#f7f5ee",color:"#173d32",fontFamily:"Arial,sans-serif"}}>
      <section style={{maxWidth:760,margin:"30px auto",background:"#fff",padding:"32px",borderRadius:24,boxShadow:"0 12px 40px rgba(20,50,40,.08)"}}>
        <p style={{letterSpacing:2,fontSize:12,fontWeight:700}}>SOCIALBOOST AI · CUSTOMER STUDIO</p>
        <h1 style={{fontSize:34,lineHeight:1.15}}>Your AI implementation assistant</h1>
        <p style={{lineHeight:1.7,color:"#53645d"}}>Ask for help putting your purchased content package into action. Request revisions, ready-to-use captions, campaign plans, posting instructions, graphics briefs, and practical next steps.</p>
        {!sessionId&&<p role="alert">Your checkout session is missing. Please return using the link from your Stripe confirmation.</p>}
        <form onSubmit={ask} style={{display:"grid",gap:12,marginTop:24}}>
          <label htmlFor="request" style={{fontWeight:700}}>What would you like SocialBoost AI to help implement?</label>
          <textarea id="request" value={message} onChange={e=>setMessage(e.target.value)} rows={5} maxLength={5000} placeholder="For example: Turn the first week of my calendar into a daily posting checklist and prepare each post's caption and visual instructions." style={{width:"100%",padding:14,border:"1px solid #ccd6cf",borderRadius:12,font:"inherit",resize:"vertical"}}/>
          <button disabled={!sessionId||loading||!message.trim()} style={{padding:"14px 20px",border:0,borderRadius:999,background:"#173d32",color:"#fff",fontWeight:700,fontSize:16,cursor:"pointer",opacity:loading?.65:1}}>{loading?"Working on your request…":"Ask SocialBoost AI"}</button>
        </form>
        {error&&<p role="alert" style={{color:"#a12b2b"}}>{error}</p>}
        {answer&&<section style={{marginTop:24,padding:20,background:"#f4f7f3",borderRadius:14,whiteSpace:"pre-wrap",lineHeight:1.7}}><h2 style={{marginTop:0}}>Your implementation plan</h2>{answer}</section>}
        <p style={{fontSize:13,color:"#65756c",marginTop:24}}>The assistant can prepare content and guide you. Publishing or scheduling directly requires your authorization and supported social-platform connections.</p>
        <a href="/" style={{display:"inline-block",marginTop:12,color:"#173d32"}}>Back to SocialBoost AI</a>
      </section>
    </main>
  );
}
