"use client";

import {useEffect,useMemo,useState} from "react";
import {Activity,ArrowDownToLine,ArrowUpRight,BarChart3,CalendarDays,CheckCircle2,ChevronRight,Clock3,FileText,FolderOpen,LayoutDashboard,LogOut,MessageCircle,PenLine,Sparkles,Target,Users, WandSparkles} from "lucide-react";

type Post={title?:string;platform?:string;hook?:string;visual_direction?:string};
type CalendarItem={day?:number;post_type?:string;topic?:string;caption_number?:number};
type Campaign={name?:string;objective?:string;execution?:string};
type PackageData={business_name?:string;industry?:string;email?:string;target_audience?:string;brand_voice?:string;content_goals?:string;generated_content?:{post_concepts?:Post[];captions?:string[];calendar?:CalendarItem[];campaign_ideas?:Campaign[]}};
type Message={role:"assistant"|"user";text:string};

const nav=[{id:"overview",label:"Overview",icon:LayoutDashboard},{id:"content",label:"Content library",icon:FolderOpen},{id:"calendar",label:"Content calendar",icon:CalendarDays},{id:"campaigns",label:"Campaigns",icon:Target},{id:"assistant",label:"AI assistant",icon:Sparkles}];

export default function CheckoutSuccess(){
 const [sessionId,setSessionId]=useState("");
 const [pkg,setPkg]=useState<PackageData|null>(null);
 const [active,setActive]=useState("overview");
 const [loading,setLoading]=useState(true);
 const [loadError,setLoadError]=useState("");
 const [request,setRequest]=useState("");
 const [messages,setMessages]=useState<Message[]>([{role:"assistant",text:"Hi! I'm your SocialBoost AI implementation partner. I can help turn your package into ready-to-use posts, refine captions, plan campaigns, and organize your posting schedule. What would you like to work on first?"}]);
 const [asking,setAsking]=useState(false);
 const [chatError,setChatError]=useState("");
 const [downloadMenu,setDownloadMenu]=useState(false);

 useEffect(()=>{setSessionId(new URLSearchParams(window.location.search).get("session_id")||"");},[]);
 useEffect(()=>{
  if(!sessionId)return;
  let cancelled=false;
  (async()=>{
   setLoading(true);setLoadError("");
   try{
    const response=await fetch("/api/assistant?session_id="+encodeURIComponent(sessionId),{cache:"no-store"});
    const data=await response.json() as {package?:PackageData;error?:string};
    if(!response.ok||!data.package)throw new Error(data.error||"We couldn't load your paid package.");
    if(!cancelled)setPkg(data.package);
   }catch(error){if(!cancelled)setLoadError(error instanceof Error?error.message:"Please refresh and try again.");}
   finally{if(!cancelled)setLoading(false);}
  })();
  return ()=>{cancelled=true;};
 },[sessionId]);

 const content=pkg?.generated_content;
 const posts=content?.post_concepts||[];
 const captions=content?.captions||[];
 const calendar=content?.calendar||[];
 const campaigns=content?.campaign_ideas||[];
 const title=pkg?.business_name||"Your business";
 const completion=useMemo(()=>Math.round(([posts.length===12,captions.length===12,calendar.length===30,campaigns.length===5].filter(Boolean).length/4)*100),[posts.length,captions.length,calendar.length,campaigns.length]);

 async function askAssistant(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!request.trim()||!sessionId||asking)return;
  const userText=request.trim();setMessages(old=>[...old,{role:"user",text:userText}]);setRequest("");setAsking(true);setChatError("");
  try{
   const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:sessionId,message:userText})});
   const data=await response.json() as {answer?:string;error?:string};
   if(!response.ok||!data.answer)throw new Error(data.error||"The assistant couldn't respond.");
   setMessages(old=>[...old,{role:"assistant",text:data.answer!}]);
  }catch(error){setChatError(error instanceof Error?error.message:"Please try again.");}
  finally{setAsking(false);}
 }

 function downloadPackage(){
  if(!content)return;
  const blob=new Blob([JSON.stringify({business:title,package:"SocialBoost AI Starter Package",post_concepts:posts,captions,calendar,campaign_ideas:campaigns},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="socialboost-ai-package.json";link.click();URL.revokeObjectURL(url);
 }

 const card={background:"#fff",border:"1px solid #e8e7f2",borderRadius:17,boxShadow:"0 4px 18px rgba(30,25,80,.04)"};
 if(loading||loadError||!pkg){
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#f5f4fb",fontFamily:"Arial,sans-serif",color:"#161b42"}}><section style={{...card,maxWidth:520,padding:32,textAlign:"center"}}><div style={{fontSize:13,fontWeight:800,letterSpacing:2,color:"#7749df"}}>SOCIALBOOST AI CUSTOMER STUDIO</div><h1>{loading?"Preparing your customer dashboard":loadError?"We couldn't load your package":"Payment session missing"}</h1><p style={{color:"#626781",lineHeight:1.6}}>{loading?"Verifying your payment and loading your purchased content…":loadError||"Please reopen the secure return link from your Stripe checkout."}</p>{loadError&&<button onClick={()=>window.location.reload()} style={{padding:"12px 18px",border:0,borderRadius:10,background:"#6744df",color:"#fff",fontWeight:700}}>Try again</button>}</section></main>;
 }

 const Stat=({icon:Icon,label,value,sub}:{icon:typeof Users;label:string;value:string;sub:string})=><div style={{...card,padding:18,display:"flex",alignItems:"center",gap:13,minWidth:0}}><div style={{width:42,height:42,borderRadius:13,display:"grid",placeItems:"center",background:"#eee9ff",color:"#6948db"}}><Icon size={20}/></div><div style={{minWidth:0}}><div style={{fontSize:12,color:"#777b94"}}>{label}</div><strong style={{display:"block",fontSize:25,color:"#171d46",marginTop:3}}>{value}</strong><div style={{fontSize:11,color:"#9295a8",marginTop:3}}>{sub}</div></div></div>;

 return <main style={{minHeight:"100vh",background:"#f5f4fb",color:"#171d46",fontFamily:"Arial,sans-serif"}}>
  <div style={{display:"grid",gridTemplateColumns:"238px minmax(0,1fr)",minHeight:"100vh"}}>
   <aside style={{background:"#fff",borderRight:"1px solid #e9e7f1",padding:"22px 15px",display:"flex",flexDirection:"column",gap:22}}>
    <a href="/" style={{display:"flex",alignItems:"center",gap:10,textDecoration:"none",color:"#171d46",padding:"0 5px"}}><span style={{width:39,height:39,borderRadius:12,background:"linear-gradient(135deg,#6245e9,#eb55ae)",display:"grid",placeItems:"center",color:"#fff"}}><BarChart3 size={22}/></span><span><b style={{fontSize:15,display:"block"}}>SOCIALBOOST <span style={{color:"#8a55df"}}>AI</span></b><small style={{fontSize:9,color:"#7e8298",letterSpacing:1}}>GROW · ENGAGE · CONVERT</small></span></a>
    <div style={{fontSize:10,color:"#9b9db0",fontWeight:800,letterSpacing:1,padding:"0 10px"}}>YOUR WORKSPACE</div>
    <nav style={{display:"grid",gap:5}}>{nav.map(item=>{const Icon=item.icon;return <button key={item.id} onClick={()=>setActive(item.id)} style={{display:"flex",alignItems:"center",gap:11,padding:"12px 11px",border:0,borderRadius:10,textAlign:"left",fontWeight:700,fontSize:13,cursor:"pointer",background:active===item.id?"linear-gradient(100deg,#6545e8,#c14fc8)":"transparent",color:active===item.id?"#fff":"#5f6480"}}><Icon size={17}/>{item.label}{item.id==="assistant"&&<span style={{marginLeft:"auto",fontSize:9,background:active===item.id?"#ffffff33":"#eee9ff",color:active===item.id?"#fff":"#6948db",padding:"3px 6px",borderRadius:10}}>AI</span>}</button>})}</nav>
    <div style={{marginTop:"auto",padding:15,borderRadius:15,background:"linear-gradient(145deg,#342078,#8d43c9)",color:"#fff"}}><Sparkles size={20}/><b style={{display:"block",marginTop:12,fontSize:13}}>Your AI partner</b><p style={{fontSize:11,lineHeight:1.5,color:"#eee4ff"}}>Ask for ideas, revisions and practical implementation help.</p><button onClick={()=>setActive("assistant")} style={{border:0,borderRadius:9,padding:"9px 11px",fontSize:11,fontWeight:800,color:"#4e2b9d",background:"#fff",cursor:"pointer"}}>Open assistant →</button></div>
    <div style={{display:"flex",alignItems:"center",gap:9,padding:"0 5px"}}><div style={{width:34,height:34,borderRadius:"50%",background:"#e9e3ff",display:"grid",placeItems:"center",color:"#6948db"}}><Users size={17}/></div><div style={{minWidth:0}}><b style={{fontSize:11,display:"block",maxWidth:150,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{title}</b><small style={{fontSize:10,color:"#81859a"}}>Customer workspace</small></div></div>
   </aside>
   <section style={{minWidth:0,padding:"22px clamp(16px,3vw,38px) 40px"}}>
    <header style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:15,flexWrap:"wrap",marginBottom:25}}><div><div style={{fontSize:11,color:"#7d8199",fontWeight:700}}>YOUR SOCIAL MEDIA WORKSPACE</div><h1 style={{fontSize:28,margin:"7px 0 5px",letterSpacing:-1}}>{active==="overview"?"Dashboard":nav.find(x=>x.id===active)?.label}</h1><p style={{fontSize:12,color:"#7b8097",margin:0}}>Welcome to your content studio, {title}.</p></div><div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:11,fontWeight:800,color:"#16865a",background:"#ddf7eb",padding:"9px 12px",borderRadius:20,display:"flex",alignItems:"center",gap:6}}><CheckCircle2 size={14}/> Package paid · Unlocked</span><button onClick={downloadPackage} style={{border:0,borderRadius:10,padding:"11px 14px",background:"#6848df",color:"#fff",fontSize:12,fontWeight:800,cursor:"pointer",display:"flex",alignItems:"center",gap:7}}><ArrowDownToLine size={15}/> Download package</button></div></header>

    {active==="overview"&&<><div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:13,marginBottom:18}}><Stat icon={FileText} label="Post concepts" value={String(posts.length)} sub="Customized ideas"/><Stat icon={PenLine} label="Captions" value={String(captions.length)} sub="Ready to refine"/><Stat icon={CalendarDays} label="Calendar days" value={String(calendar.length)} sub="30-day plan"/><Stat icon={Target} label="Campaign ideas" value={String(campaigns.length)} sub="Promotion starters"/></div>
    <div style={{display:"grid",gridTemplateColumns:"minmax(0,1.5fr) minmax(260px,.8fr)",gap:16}}><section style={{...card,padding:21}}><div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center"}}><div><h2 style={{fontSize:17,margin:"0 0 5px"}}>Your package</h2><p style={{fontSize:11,color:"#888ca1",margin:0}}>Your purchased content, ready to put to work</p></div><span style={{fontSize:10,color:"#16865a",background:"#e3f8ef",padding:"6px 9px",borderRadius:20,fontWeight:800}}>UNLOCKED</span></div><div style={{marginTop:22,display:"grid",gap:15}}>{[{label:"12 post concepts",n:posts.length,goal:12},{label:"12 captions",n:captions.length,goal:12},{label:"30-day calendar",n:calendar.length,goal:30},{label:"5 campaign ideas",n:campaigns.length,goal:5}].map(x=><div key={x.label}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:7}}><b>{x.label}</b><span style={{color:"#777b92"}}>{x.n}/{x.goal}</span></div><div style={{height:7,background:"#efedf6",borderRadius:8,overflow:"hidden"}}><div style={{width:Math.min(100,x.n/x.goal*100)+"%",height:"100%",background:"linear-gradient(90deg,#6746e8,#d452b7)",borderRadius:8}}/></div></div>)}</div><button onClick={()=>setActive("content")} style={{marginTop:22,border:0,background:"transparent",color:"#6848df",fontSize:12,fontWeight:800,cursor:"pointer"}}>Explore your content <ArrowUpRight size={14} style={{verticalAlign:"middle"}}/></button></section>
    <section style={{...card,padding:21,background:"linear-gradient(145deg,#fff,#f6f1ff)"}}><div style={{width:42,height:42,borderRadius:13,background:"linear-gradient(135deg,#6946e8,#d44bb6)",display:"grid",placeItems:"center",color:"#fff"}}><WandSparkles size={21}/></div><h2 style={{fontSize:18,margin:"17px 0 8px"}}>Let's implement your plan</h2><p style={{fontSize:12,color:"#777b92",lineHeight:1.7}}>Ask your AI partner to refine content, prepare campaign assets, or turn your calendar into a practical action plan.</p><button onClick={()=>setActive("assistant")} style={{marginTop:9,border:0,borderRadius:10,padding:"12px 15px",background:"#6848df",color:"#fff",fontWeight:800,fontSize:12,cursor:"pointer"}}>Chat with your AI assistant →</button></section></div>
    <section style={{...card,padding:20,marginTop:16}}><h2 style={{fontSize:17,margin:"0 0 14px"}}>Next up in your content plan</h2>{calendar.slice(0,4).map((x,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 0",borderTop:"1px solid #f0eff5"}}><div style={{width:38,height:38,borderRadius:10,background:"#f0ebff",color:"#704de0",display:"grid",placeItems:"center",fontSize:12,fontWeight:800}}>D{x.day??i+1}</div><div style={{minWidth:0,flex:1}}><b style={{fontSize:12}}>{x.topic||"Content idea"}</b><div style={{fontSize:10,color:"#8b8fa3",marginTop:3}}>{x.post_type||"Social post"} · Caption {x.caption_number??i+1}</div></div><ChevronRight size={16} color="#a4a6b6"/></div>)}</section></>}

    {active==="content"&&<div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:14}}>{posts.map((post,i)=><article key={i} style={{...card,padding:18}}><div style={{fontSize:10,color:"#7653df",fontWeight:800}}>POST CONCEPT {String(i+1).padStart(2,"0")} · {post.platform||"SOCIAL"}</div><h2 style={{fontSize:18,margin:"12px 0 8px"}}>{post.title||"Post concept"}</h2><p style={{fontSize:12,lineHeight:1.6,color:"#5f6480"}}>{post.hook}</p><div style={{padding:12,background:"#f7f5fc",borderRadius:10,fontSize:11,lineHeight:1.6,color:"#6b6e84"}}><b>Visual direction</b><br/>{post.visual_direction}</div>{captions[i]&&<p style={{fontSize:12,lineHeight:1.6}}><b>Caption {i+1}</b><br/>{captions[i]}</p>}</article>)}</div>}

    {active==="calendar"&&<section style={{...card,padding:20}}><h2 style={{fontSize:18,marginTop:0}}>Your 30-day content calendar</h2><div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:9}}>{calendar.map((x,i)=><article key={i} style={{border:"1px solid #eeedf5",borderRadius:11,padding:13,display:"flex",gap:11}}><b style={{fontSize:12,color:"#6948db",minWidth:35}}>Day {x.day??i+1}</b><div><b style={{fontSize:12}}>{x.topic}</b><div style={{fontSize:10,color:"#85899e",marginTop:4}}>{x.post_type} · Caption {x.caption_number}</div></div></article>)}</div></section>}

    {active==="campaigns"&&<div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:14}}>{campaigns.map((x,i)=><article key={i} style={{...card,padding:20}}><div style={{fontSize:10,color:"#7653df",fontWeight:800}}>CAMPAIGN 0{i+1}</div><h2 style={{fontSize:18,margin:"12px 0"}}>{x.name}</h2><p style={{fontSize:12,lineHeight:1.6,color:"#5f6480"}}><b>Objective</b><br/>{x.objective}</p><p style={{fontSize:12,lineHeight:1.6,color:"#5f6480"}}><b>Execution</b><br/>{x.execution}</p></article>)}</div>}

    {active==="assistant"&&<section style={{...card,padding:20,maxWidth:900}}><div style={{display:"flex",alignItems:"center",gap:12,paddingBottom:15,borderBottom:"1px solid #eeedf5"}}><div style={{width:42,height:42,borderRadius:13,background:"linear-gradient(135deg,#6946e8,#d44bb6)",color:"#fff",display:"grid",placeItems:"center"}}><Sparkles size={21}/></div><div><b style={{fontSize:14}}>SocialBoost AI Implementation Assistant</b><div style={{fontSize:10,color:"#16865a",marginTop:4}}>Available · Connected to your purchased package</div></div></div><div style={{display:"grid",gap:12,padding:"18px 0",maxHeight:440,overflowY:"auto"}}>{messages.map((m,i)=><div key={i} style={{justifySelf:m.role==="user"?"end":"start",maxWidth:"88%",padding:14,borderRadius:14,background:m.role==="user"?"#6848df":"#f3f1fa",color:m.role==="user"?"#fff":"#303653",fontSize:12,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{m.text}</div>)}{asking&&<div style={{fontSize:11,color:"#7b7f96"}}>Your assistant is preparing a response…</div>}</div><form onSubmit={askAssistant} style={{display:"grid",gap:10}}><textarea value={request} onChange={e=>setRequest(e.target.value)} rows={3} maxLength={5000} placeholder="Ask for a caption revision, campaign plan, posting checklist, or implementation help…" style={{width:"100%",resize:"vertical",border:"1px solid #dedbea",borderRadius:12,padding:13,font:"inherit",fontSize:12}}/><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}><span style={{fontSize:10,color:"#898da1"}}>Your assistant uses your package details as context.</span><button disabled={asking||!request.trim()} style={{border:0,borderRadius:10,padding:"11px 16px",background:"#6848df",color:"#fff",fontWeight:800,cursor:"pointer",opacity:asking ? 0.6 : 1}}>{asking?"Working…":"Send request"}</button></div>{chatError&&<p role="alert" style={{color:"#ad3449",fontSize:11}}>{chatError}</p>}</form></section>}
    <footer style={{marginTop:24,fontSize:10,color:"#9295a8",display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><span>SocialBoost AI · Your content, your workspace</span><span>Publishing and scheduling require authorized platform connections.</span></footer>
   </section>
  </div>
  <style jsx>{`@media(max-width:850px){main>div{grid-template-columns:1fr!important}aside{border-right:0!important;border-bottom:1px solid #e9e7f1!important;padding:13px!important;gap:12px!important}aside nav{display:flex!important;overflow-x:auto}aside nav button{white-space:nowrap!important;flex-shrink:0}aside>div:nth-child(2),aside>div:last-child{display:none!important}aside>div:nth-last-child(2){display:none!important}}@media(max-width:620px){section>header>div:last-child{width:100%;flex-wrap:wrap}section>div[style*=grid-template-columns]{grid-template-columns:1fr!important}section article{min-width:0}}`}</style>
 </main>;
}
