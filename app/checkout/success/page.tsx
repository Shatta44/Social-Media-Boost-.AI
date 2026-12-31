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
 const [actionNotice,setActionNotice]=useState("");
 const [profileOpen,setProfileOpen]=useState(false);
 const [dashboardOpen,setDashboardOpen]=useState(false);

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
 const initials=title.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]?.toUpperCase()).join("")||"SB";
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

 function downloadPostGraphic(index:number){
  const post=posts[index];
  if(!post)return;
  const esc=(value:unknown)=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[char]||char));
  const palette=[["#5638d5","#e75aab"],["#123f56","#45b6a7"],["#a44732","#f2b85b"],["#35235f","#b58af4"]];
  const [a,b]=palette[index%palette.length];
  const heading=esc(post.title||`Social post ${index+1}`);
  const hook=esc(post.hook||"Connect with your audience.");
  const brand=esc(title);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1080" height="1080" rx="48" fill="url(#g)"/><circle cx="910" cy="160" r="240" fill="#fff" opacity=".09"/><circle cx="150" cy="950" r="300" fill="#fff" opacity=".08"/><rect x="86" y="100" width="908" height="880" rx="38" fill="#10152a" opacity=".14"/><text x="130" y="190" fill="#fff" font-family="Arial,sans-serif" font-size="34" font-weight="700">${brand}</text><path d="M130 245h120" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/><text x="130" y="450" fill="#fff" font-family="Arial,sans-serif" font-size="76" font-weight="800">${heading.slice(0,34)}</text><foreignObject x="130" y="510" width="820" height="260"><div xmlns="http://www.w3.org/1999/xhtml" style="font:400 38px/1.35 Arial,sans-serif;color:white">${hook.slice(0,130)}</div></foreignObject><text x="130" y="900" fill="#fff" font-family="Arial,sans-serif" font-size="25" letter-spacing="5">SOCIALBOOST AI · POST ${String(index+1).padStart(2,"0")}</text></svg>`;
  const blob=new Blob([svg],{type:"image/svg+xml;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;link.download=`socialboost-post-${String(index+1).padStart(2,"0")}.svg`;
  document.body.appendChild(link);link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
 }

 async function copyCaption(index:number){
  const caption=captions[index];
  if(!caption)return;
  try{
   await navigator.clipboard.writeText(caption);
   setActionNotice(`Caption ${index+1} copied.`);
  }catch{
   setActionNotice("Clipboard access was blocked. Select and copy the caption text instead.");
  }
 }

 function exportCalendar(){
  const quote=(value:unknown)=>`"${String(value??"").replace(/"/g,'""')}"`;
  const rows=[["Day","Format","Topic","Caption number"],...calendar.map(item=>[item.day,item.post_type,item.topic,item.caption_number])];
  const csv=rows.map(row=>row.map(quote).join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;link.download="socialboost-30-day-content-calendar.csv";
  document.body.appendChild(link);link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
 }

 function downloadPackage(){
  if(!content)return;
  const esc=(value:unknown)=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]||char));
  const palette=[["#5638d5","#e75aab"],["#123f56","#45b6a7"],["#a44732","#f2b85b"],["#35235f","#b58af4"]];
  const graphics=posts.map((post,i)=>{
   const [a,b]=palette[i%palette.length];
   const heading=esc(post.title||`Social post ${i+1}`);
   const hook=esc(post.hook||"Connect with your audience.");
   const brand=esc(title);
   return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080" role="img" aria-label="${heading}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1080" height="1080" rx="48" fill="url(#g)"/><circle cx="910" cy="160" r="240" fill="#fff" opacity=".09"/><circle cx="150" cy="950" r="300" fill="#fff" opacity=".08"/><rect x="86" y="100" width="908" height="880" rx="38" fill="#10152a" opacity=".14"/><text x="130" y="190" fill="#fff" font-family="Arial,sans-serif" font-size="34" font-weight="700">${brand}</text><path d="M130 245h120" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/><text x="130" y="450" fill="#fff" font-family="Arial,sans-serif" font-size="76" font-weight="800">${heading.slice(0,34)}</text><foreignObject x="130" y="510" width="820" height="260"><div xmlns="http://www.w3.org/1999/xhtml" style="font:400 38px/1.35 Arial,sans-serif;color:white">${hook.slice(0,130)}</div></foreignObject><text x="130" y="900" fill="#fff" font-family="Arial,sans-serif" font-size="25" letter-spacing="5">SOCIALBOOST AI · POST ${String(i+1).padStart(2,"0")}</text></svg>`;
  });
  const postSections=posts.map((post,i)=>`<article class="post"><div class="art">${graphics[i]}</div><h2>${i+1}. ${esc(post.title)}</h2><p><b>Platform:</b> ${esc(post.platform)}</p><p><b>Hook:</b> ${esc(post.hook)}</p><p><b>Visual direction:</b> ${esc(post.visual_direction)}</p><p><b>Caption:</b><br/>${esc(captions[i]||"")}</p></article>`).join("");
  const calendarRows=calendar.map(x=>`<tr><td>Day ${esc(x.day)}</td><td>${esc(x.post_type)}</td><td>${esc(x.topic)}</td><td>${esc(x.caption_number)}</td></tr>`).join("");
  const campaignSections=campaigns.map((x,i)=>`<article><h3>${i+1}. ${esc(x.name)}</h3><p><b>Objective:</b> ${esc(x.objective)}</p><p><b>Execution:</b> ${esc(x.execution)}</p></article>`).join("");
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} - SocialBoost AI Package</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#182044;line-height:1.55;margin:0;background:#f5f4fb}.wrap{max-width:980px;margin:auto;padding:36px 20px}.hero{padding:42px;border-radius:24px;background:linear-gradient(120deg,#39257e,#8c43ca);color:white}.hero h1{font-size:34px;margin:8px 0}.section{background:white;border:1px solid #e7e4f1;border-radius:18px;padding:26px;margin-top:22px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.post{border:1px solid #eceaf3;border-radius:14px;padding:16px;break-inside:avoid}.art svg{width:100%;height:auto;border-radius:10px}.post h2{font-size:18px}.post p,article p{font-size:14px}.art{margin-bottom:12px}table{border-collapse:collapse;width:100%;font-size:13px}td,th{border-bottom:1px solid #e8e6ef;text-align:left;padding:10px}th{background:#f5f2fc}.muted{color:#dcd4ff}@media(max-width:650px){.grid{grid-template-columns:1fr}.hero{padding:26px}}@media print{body{background:#fff}.wrap{max-width:none;padding:0}.section{break-inside:avoid}.hero{print-color-adjust:exact;-webkit-print-color-adjust:exact}.art{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><main class="wrap"><header class="hero"><div class="muted">SOCIALBOOST AI · STARTER PACKAGE</div><h1>${esc(title)}</h1><p>Your customized social media starter package</p><p>12 post concepts · 12 captions · 30-day calendar · 5 campaign ideas</p></header><section class="section"><h2>Your 12 post concepts and graphics</h2><div class="grid">${postSections}</div></section><section class="section"><h2>30-day content calendar</h2><table><thead><tr><th>Day</th><th>Format</th><th>Topic</th><th>Caption</th></tr></thead><tbody>${calendarRows}</tbody></table></section><section class="section"><h2>5 promotional campaign ideas</h2>${campaignSections}</section><section class="section"><h2>Implementation note</h2><p>Use the included visual concepts and captions as editable starting assets. Review all business claims and details before publishing. SocialBoost AI does not publish or schedule posts unless an authorized platform connection is available.</p><p>Created by SocialBoost AI for ${esc(title)}.</p></section></main></body></html>`;
  const blob=new Blob([html],{type:"text/html;charset=utf-8"});
  const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="socialboost-ai-complete-package.html";document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
 }

 const card={background:"linear-gradient(145deg,rgba(13,17,57,.88),rgba(18,10,61,.82))",backdropFilter:"blur(18px)",border:"1px solid rgba(72,218,255,.62)",borderRadius:17,boxShadow:"0 0 0 1px rgba(176,55,255,.14),0 10px 36px rgba(0,0,0,.32),inset 0 0 28px rgba(69,65,255,.09)"};
 if(loading||loadError||!pkg){
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#f5f4fb",fontFamily:"Arial,sans-serif",color:"#161b42"}}><section style={{...card,maxWidth:520,padding:32,textAlign:"center"}}><div style={{fontSize:13,fontWeight:800,letterSpacing:2,color:"#7749df"}}>SOCIALBOOST AI CUSTOMER STUDIO</div><h1>{loading?"Preparing your customer dashboard":loadError?"We couldn't load your package":"Payment session missing"}</h1><p style={{color:"#626781",lineHeight:1.6}}>{loading?"Verifying your payment and loading your purchased content…":loadError||"Please reopen the secure return link from your Stripe checkout."}</p>{loadError&&<button onClick={()=>window.location.reload()} style={{padding:"12px 18px",border:0,borderRadius:10,background:"#6744df",color:"#fff",fontWeight:700}}>Try again</button>}</section></main>;
 }

 if(!dashboardOpen){
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:22,backgroundColor:"#080521",backgroundImage:"linear-gradient(145deg,rgba(8,4,35,.78),rgba(18,5,53,.72)),url(/cyberpunk-hologram.svg)",backgroundSize:"cover",backgroundPosition:"center",color:"#fff",fontFamily:"Arial,sans-serif"}}>
   <section style={{width:"min(100%,620px)",padding:20,borderRadius:24,border:"1px solid rgba(81,221,255,.65)",background:"rgba(12,8,48,.91)",boxShadow:"0 0 55px rgba(112,48,255,.28)",textAlign:"center"}}>
    <div style={{fontSize:11,fontWeight:900,letterSpacing:2,color:"#80eaff"}}>SOCIALBOOST AI · SECURE DELIVERY</div>
    <div style={{position:"relative",overflow:"hidden",borderRadius:17,margin:"15px auto",maxWidth:430,aspectRatio:"1 / 1",background:"#17083e"}}>
     <img src="/socialboost-preview-folder.webp" alt="Your SocialBoost AI preview package cover" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
     <div style={{position:"absolute",left:12,right:12,bottom:12,padding:11,borderRadius:12,background:"rgba(28,8,65,.82)",border:"1px solid rgba(255,255,255,.4)",fontWeight:900,letterSpacing:1}}>📁 YOUR PACKAGE FOLDER · UNLOCKED</div>
    </div>
    <div style={{display:"inline-flex",alignItems:"center",gap:7,padding:"8px 13px",borderRadius:30,background:"rgba(14,137,91,.18)",border:"1px solid rgba(77,255,180,.6)",color:"#8affca",fontSize:11,fontWeight:900}}>✓ PAYMENT APPROVED · ACCESS GRANTED</div>
    <h1 style={{fontSize:27,lineHeight:1.2,margin:"16px 0 8px"}}>Your content folder is unlocked.</h1>
    <p style={{fontSize:13,lineHeight:1.65,color:"#d1d3f3",margin:"0 auto 16px",maxWidth:450}}>Stripe confirmed your payment. Your complete package is now available, including all post concepts, captions, the 30-day calendar, campaign ideas and downloads.</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:9,textAlign:"left",margin:"0 auto 18px",maxWidth:440}}>
     {[["12","Post concepts"],["12","Captions"],["30","Calendar days"],["5","Campaign ideas"]].map(([n,label])=><div key={label} style={{padding:12,borderRadius:11,background:"rgba(255,255,255,.07)",border:"1px solid rgba(91,213,255,.25)"}}><b style={{display:"block",fontSize:21,color:"#f6a6ff"}}>{n}</b><span style={{fontSize:11,color:"#e2e2ff"}}>{label}</span></div>)}
    </div>
    <button onClick={()=>setDashboardOpen(true)} style={{width:"100%",maxWidth:440,border:0,borderRadius:12,padding:"15px 18px",background:"linear-gradient(100deg,#6545e8,#d13fba)",boxShadow:"0 0 25px rgba(196,65,255,.28)",color:"#fff",fontSize:14,fontWeight:900,cursor:"pointer"}}>Open my customer dashboard →</button>
    <p style={{fontSize:10,color:"#9fa8d8",margin:"12px 0 0"}}>Your full content remains protected behind this verified payment session.</p>
   </section>
  </main>;
 }

 const Stat=({icon:Icon,label,value,sub}:{icon:typeof Users;label:string;value:string;sub:string})=><div style={{...card,padding:18,display:"flex",alignItems:"center",gap:13,minWidth:0}}><div style={{width:42,height:42,borderRadius:13,display:"grid",placeItems:"center",background:"rgba(117,57,255,.28)",color:"#6948db"}}><Icon size={20}/></div><div style={{minWidth:0}}><div style={{fontSize:12,color:"#777b94"}}>{label}</div><strong style={{display:"block",fontSize:25,color:"#f7f4ff",marginTop:3}}>{value}</strong><div style={{fontSize:11,color:"#aab1d8",marginTop:3}}>{sub}</div></div></div>;

 return <main style={{minHeight:"100vh",backgroundColor:"#05071e",backgroundImage:"linear-gradient(110deg,rgba(4,5,25,.76),rgba(5,5,28,.48)),url(/cyberpunk-hologram.svg)",backgroundSize:"cover",backgroundPosition:"center top",backgroundAttachment:"fixed",color:"#f7f4ff",fontFamily:"Arial,sans-serif"}}>
  <div style={{display:"grid",gridTemplateColumns:"238px minmax(0,1fr)",minHeight:"100vh"}}>
   <aside style={{background:"linear-gradient(180deg,rgba(10,8,48,.94),rgba(27,8,72,.91))",backdropFilter:"blur(18px)",borderRight:"1px solid rgba(68,220,255,.5)",boxShadow:"8px 0 35px rgba(4,4,30,.28)",padding:"22px 15px",display:"flex",flexDirection:"column",gap:22}}>
    <a href="/" style={{display:"flex",alignItems:"center",gap:10,textDecoration:"none",color:"#f7f4ff",padding:"0 5px"}}><span style={{width:39,height:39,borderRadius:12,background:"linear-gradient(135deg,#6245e9,#eb55ae)",display:"grid",placeItems:"center",color:"#fff"}}><BarChart3 size={22}/></span><span><b style={{fontSize:15,display:"block"}}>SOCIALBOOST <span style={{color:"#8a55df"}}>AI</span></b><small style={{fontSize:9,color:"#7e8298",letterSpacing:1}}>GROW · ENGAGE · CONVERT</small></span></a>
    <div style={{fontSize:10,color:"#9b9db0",fontWeight:800,letterSpacing:1,padding:"0 10px"}}>YOUR WORKSPACE</div>
    <nav style={{display:"grid",gap:5}}>{nav.map(item=>{const Icon=item.icon;return <button key={item.id} onClick={()=>setActive(item.id)} style={{display:"flex",alignItems:"center",gap:11,padding:"12px 11px",border:0,borderRadius:10,textAlign:"left",fontWeight:700,fontSize:13,cursor:"pointer",background:active===item.id?"linear-gradient(100deg,#6545e8,#c14fc8)":"transparent",color:active===item.id?"#fff":"#5f6480"}}><Icon size={17}/>{item.label}{item.id==="assistant"&&<span style={{marginLeft:"auto",fontSize:9,background:active===item.id?"#ffffff33":"#eee9ff",color:active===item.id?"#fff":"#6948db",padding:"3px 6px",borderRadius:10}}>AI</span>}</button>})}</nav>
    <div style={{marginTop:"auto",padding:15,borderRadius:15,background:"linear-gradient(145deg,#342078,#8d43c9)",color:"#fff"}}><Sparkles size={20}/><b style={{display:"block",marginTop:12,fontSize:13}}>Your AI partner</b><p style={{fontSize:11,lineHeight:1.5,color:"#eee4ff"}}>Ask for ideas, revisions and practical implementation help.</p><button onClick={()=>setActive("assistant")} style={{border:0,borderRadius:9,padding:"9px 11px",fontSize:11,fontWeight:800,color:"#4e2b9d",background:"rgba(9,12,47,.86)",cursor:"pointer"}}>Open assistant →</button></div>
    <div style={{display:"flex",alignItems:"center",gap:9,padding:"0 5px"}}><div style={{width:34,height:34,borderRadius:"50%",background:"rgba(117,57,255,.28)",display:"grid",placeItems:"center",color:"#6948db"}}><Users size={17}/></div><div style={{minWidth:0}}><b style={{fontSize:11,display:"block",maxWidth:150,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{title}</b><small style={{fontSize:10,color:"#aeb8df"}}>Customer workspace</small></div></div>
   </aside>
   <section style={{minWidth:0,padding:"22px clamp(16px,3vw,38px) 40px",backgroundColor:"rgba(4,7,29,.12)",backgroundImage:"linear-gradient(115deg,rgba(4,5,25,.20),rgba(9,7,43,.12)),url(/cyberpunk-hologram.svg)",backgroundSize:"cover",backgroundPosition:"center top",backgroundAttachment:"fixed"}}>
    <header style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:15,flexWrap:"wrap",marginBottom:25,padding:"5px 0 17px",borderBottom:"1px solid rgba(58,220,255,.25)"}}><div><div style={{fontSize:11,color:"#7feaff",fontWeight:800,letterSpacing:2}}>SOCIALBOOST AI · CUSTOMER STUDIO</div><h1 style={{fontSize:28,margin:"7px 0 5px",letterSpacing:-1,color:"#fff",textShadow:"0 0 18px rgba(69,202,255,.35)"}}>{active==="overview"?"Welcome back":nav.find(x=>x.id===active)?.label}{active==="overview"?" 👋":""}</h1><p style={{fontSize:12,color:"#c5c9ed",margin:0}}>Your content studio is ready, {title}.</p></div><div style={{display:"flex",alignItems:"center",gap:10,position:"relative"}}><span style={{fontSize:11,fontWeight:800,color:"#76ffbf",background:"rgba(12,117,83,.22)",border:"1px solid rgba(64,255,176,.6)",boxShadow:"0 0 16px rgba(38,255,171,.15)",padding:"9px 12px",borderRadius:20,display:"flex",alignItems:"center",gap:6}}><CheckCircle2 size={14}/> Paid · Unlocked</span><button onClick={downloadPackage} style={{border:"1px solid #26dfff",borderRadius:10,padding:"11px 14px",background:"linear-gradient(110deg,#5d24d8,#a51bd0)",boxShadow:"0 0 18px rgba(30,213,255,.35),inset 0 0 12px rgba(255,255,255,.12)",color:"#fff",fontSize:12,fontWeight:800,cursor:"pointer",display:"flex",alignItems:"center",gap:7}}><ArrowDownToLine size={15}/> Download package</button><button aria-label="Open customer profile" aria-expanded={profileOpen} onClick={()=>setProfileOpen(v=>!v)} style={{width:48,height:48,flexShrink:0,borderRadius:"50%",border:"2px solid #f04bff",background:"radial-gradient(circle at 35% 25%,#5330a9,#11133e 70%)",boxShadow:"0 0 0 4px rgba(119,62,255,.2),0 0 22px rgba(242,62,255,.65)",color:"#fff",fontSize:14,fontWeight:900,cursor:"pointer",display:"grid",placeItems:"center"}}>{initials}</button>{profileOpen&&<div style={{position:"absolute",right:0,top:58,zIndex:30,width:245,padding:15,borderRadius:14,background:"rgba(8,10,42,.97)",border:"1px solid #38dfff",boxShadow:"0 0 28px rgba(46,91,255,.35)",color:"#fff"}}><div style={{display:"flex",alignItems:"center",gap:10}}><div style={{width:40,height:40,borderRadius:"50%",display:"grid",placeItems:"center",background:"linear-gradient(135deg,#6b36ed,#e43fc6)",border:"1px solid #8cefff",fontWeight:900}}>{initials}</div><div style={{minWidth:0}}><b style={{fontSize:12,display:"block",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{title}</b><span style={{fontSize:10,color:"#9eeeff"}}>Customer profile</span></div></div>{pkg?.email&&<p style={{fontSize:11,color:"#d4d8f4",overflowWrap:"anywhere",margin:"12px 0 0"}}>{pkg.email}</p>}<div style={{fontSize:10,color:"#8d91b9",marginTop:12}}>Your secure SocialBoost AI workspace</div></div>}</div></header>

    {active==="overview"&&<><div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:13,marginBottom:18}}><Stat icon={FileText} label="Post concepts" value={String(posts.length)} sub="Customized ideas"/><Stat icon={PenLine} label="Captions" value={String(captions.length)} sub="Ready to refine"/><Stat icon={CalendarDays} label="Calendar days" value={String(calendar.length)} sub="30-day plan"/><Stat icon={Target} label="Campaign ideas" value={String(campaigns.length)} sub="Promotion starters"/></div>
    <div style={{display:"grid",gridTemplateColumns:"minmax(0,1.5fr) minmax(260px,.8fr)",gap:16}}><section style={{...card,padding:21}}><div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center"}}><div><h2 style={{fontFamily:"Arial,Helvetica,sans-serif",fontSize:18,fontWeight:700,lineHeight:1.45,letterSpacing:"0.02em",fontKerning:"none",fontVariantLigatures:"none",fontSynthesis:"none",display:"block",margin:"0 0 8px",whiteSpace:"normal",overflowWrap:"normal"}}>Your package</h2><p style={{fontSize:11,color:"#b9c1e8",margin:0}}>Your purchased content, ready to put to work</p></div><span style={{fontSize:10,color:"#16865a",background:"#e3f8ef",padding:"6px 9px",borderRadius:20,fontWeight:800}}>UNLOCKED</span></div><div style={{marginTop:22,display:"grid",gap:15}}>{[{label:"12 post concepts",n:posts.length,goal:12},{label:"12 captions",n:captions.length,goal:12},{label:"30-day calendar",n:calendar.length,goal:30},{label:"5 campaign ideas",n:campaigns.length,goal:5}].map(x=><div key={x.label}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:7}}><b>{x.label}</b><span style={{color:"#c3c8eb"}}>{x.n}/{x.goal}</span></div><div style={{height:7,background:"rgba(94,92,151,.35)",borderRadius:8,overflow:"hidden"}}><div style={{width:Math.min(100,x.n/x.goal*100)+"%",height:"100%",background:"linear-gradient(90deg,#6746e8,#d452b7)",borderRadius:8}}/></div></div>)}</div><button onClick={()=>setActive("content")} style={{marginTop:22,border:0,background:"transparent",color:"#f48aff",fontSize:12,fontWeight:800,cursor:"pointer"}}>Explore your content <ArrowUpRight size={14} style={{verticalAlign:"middle"}}/></button></section>
    <section style={{...card,padding:21,background:"linear-gradient(145deg,rgba(18,10,62,.90),rgba(34,10,79,.84))"}}><div style={{width:42,height:42,borderRadius:13,background:"linear-gradient(135deg,#6946e8,#d44bb6)",display:"grid",placeItems:"center",color:"#fff"}}><WandSparkles size={21}/></div><h2 style={{fontFamily:"Arial,Helvetica,sans-serif",fontSize:18,fontWeight:700,lineHeight:1.45,letterSpacing:"0.02em",fontKerning:"none",fontVariantLigatures:"none",fontSynthesis:"none",display:"block",margin:"17px 0 10px",whiteSpace:"normal",overflowWrap:"normal"}}>Let's implement your plan</h2><p style={{fontSize:12,color:"#c3c8eb",lineHeight:1.7}}>Ask your AI partner to refine content, prepare campaign assets, or turn your calendar into a practical action plan.</p><button onClick={()=>setActive("assistant")} style={{marginTop:9,border:0,borderRadius:10,padding:"12px 15px",background:"linear-gradient(110deg,#6525e8,#bb24d2)",color:"#fff",fontWeight:800,fontSize:12,cursor:"pointer"}}>Chat with your AI assistant →</button></section></div>
    <section style={{...card,padding:20,marginTop:16,minWidth:0,overflow:"hidden"}}><h2 style={{fontSize:17,lineHeight:1.4,letterSpacing:"normal",fontWeight:800,textShadow:"none",margin:"0 0 16px",display:"block",whiteSpace:"normal",overflowWrap:"break-word"}}>Next up in your content plan</h2>{calendar.slice(0,4).map((x,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 0",borderTop:"1px solid #f0eff5"}}><div style={{width:38,height:38,borderRadius:10,background:"rgba(117,57,255,.28)",color:"#704de0",display:"grid",placeItems:"center",fontSize:12,fontWeight:800}}>D{x.day??i+1}</div><div style={{minWidth:0,flex:1}}><b style={{fontSize:12}}>{x.topic||"Content idea"}</b><div style={{fontSize:10,color:"#8b8fa3",marginTop:3}}>{x.post_type||"Social post"} · Caption {x.caption_number??i+1}</div></div><ChevronRight size={16} color="#a4a6b6"/></div>)}</section>
    <section style={{...card,padding:20,marginTop:16,minWidth:0,overflow:"hidden"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:12,flexWrap:"wrap",marginBottom:14}}>
        <div><div style={{fontSize:10,fontWeight:800,letterSpacing:2,color:"#83eaff",marginBottom:5}}>YOUR CREATIVE RESOURCE VAULT</div><h2 style={{fontFamily:"Arial,Helvetica,sans-serif",fontSize:18,lineHeight:1.4,fontWeight:700,letterSpacing:"0.02em",fontVariantLigatures:"none",margin:0,color:"#fff"}}>Tools to power your content</h2><p style={{fontSize:11,color:"#c3c8eb",margin:"6px 0 0"}}>Visual guides and resources to help put your 30-day plan into action.</p></div>
      </div>
      <div className="resource-grid" style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:12}}>
        <article style={{...card,padding:0,overflow:"hidden",minWidth:0}}>
          <div style={{height:126,background:"linear-gradient(135deg,#10134c,#30115d)",display:"block",position:"relative",overflow:"hidden",borderBottom:"1px solid rgba(54,222,255,.35)"}}>
            <div role="img" aria-label="Neon content calendar" style={{position:"absolute",inset:0,width:"100%",height:"100%",backgroundImage:"url('/socialboost-exact-gallery.jpg')",backgroundSize:"200% 200%",backgroundPosition:"0% 0%",backgroundRepeat:"no-repeat"}} />
          </div><div style={{padding:12}}><b style={{display:"block",fontSize:12,color:"#fff"}}>Content calendar</b><p style={{fontSize:10,lineHeight:1.5,color:"#c3c8eb",margin:"5px 0 0"}}>Plan posts and stay consistent all month.</p></div>
        </article>
        <article style={{...card,padding:0,overflow:"hidden",minWidth:0}}>
          <div style={{height:126,background:"linear-gradient(135deg,#10134c,#30115d)",display:"block",position:"relative",overflow:"hidden",borderBottom:"1px solid rgba(235,73,255,.4)"}}>
            <div role="img" aria-label="Neon books and learning resources" style={{position:"absolute",inset:0,width:"100%",height:"100%",backgroundImage:"url('/socialboost-exact-gallery.jpg')",backgroundSize:"200% 200%",backgroundPosition:"0% 100%",backgroundRepeat:"no-repeat"}} />
          </div><div style={{padding:12}}><b style={{display:"block",fontSize:12,color:"#fff"}}>Books & learning</b><p style={{fontSize:10,lineHeight:1.5,color:"#c3c8eb",margin:"5px 0 0"}}>Build your marketing and brand knowledge.</p></div>
        </article>
        <article style={{...card,padding:0,overflow:"hidden",minWidth:0}}>
          <div style={{height:126,background:"linear-gradient(135deg,#10134c,#30115d)",display:"block",position:"relative",overflow:"hidden",borderBottom:"1px solid rgba(54,222,255,.35)"}}>
            <div role="img" aria-label="Neon creative studio" style={{position:"absolute",inset:0,width:"100%",height:"100%",backgroundImage:"url('/socialboost-exact-gallery.jpg')",backgroundSize:"200% 200%",backgroundPosition:"100% 0%",backgroundRepeat:"no-repeat"}} />
          </div><div style={{padding:12}}><b style={{display:"block",fontSize:12,color:"#fff"}}>Creative studio</b><p style={{fontSize:10,lineHeight:1.5,color:"#c3c8eb",margin:"5px 0 0"}}>Turn post ideas into eye-catching visuals.</p></div>
        </article>
        <article style={{...card,padding:0,overflow:"hidden",minWidth:0}}>
          <div style={{height:126,background:"linear-gradient(135deg,#10134c,#30115d)",display:"block",position:"relative",overflow:"hidden",borderBottom:"1px solid rgba(235,73,255,.4)"}}>
            <div role="img" aria-label="Neon campaign toolkit" style={{position:"absolute",inset:0,width:"100%",height:"100%",backgroundImage:"url('/socialboost-exact-gallery.jpg')",backgroundSize:"200% 200%",backgroundPosition:"100% 100%",backgroundRepeat:"no-repeat"}} />
          </div><div style={{padding:12}}><b style={{display:"block",fontSize:12,color:"#fff"}}>Campaign toolkit</b><p style={{fontSize:10,lineHeight:1.5,color:"#c3c8eb",margin:"5px 0 0"}}>Organize promotions and reach your audience.</p></div>
        </article>
      </div>
    </section></>}

    {active==="content"&&<div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:14}}>{posts.map((post,i)=><article key={i} style={{...card,padding:18}}><div style={{fontSize:10,color:"#7653df",fontWeight:800}}>POST CONCEPT {String(i+1).padStart(2,"0")} · {post.platform||"SOCIAL"}</div><h2 style={{fontSize:18,margin:"12px 0 8px"}}>{post.title||"Post concept"}</h2><p style={{fontSize:12,lineHeight:1.6,color:"#d5d8f4"}}>{post.hook}</p><div style={{padding:12,background:"rgba(72,49,130,.22)",borderRadius:10,fontSize:11,lineHeight:1.6,color:"#6b6e84"}}><b>Visual direction</b><br/>{post.visual_direction}</div>{captions[i]&&<p style={{fontSize:12,lineHeight:1.6}}><b>Caption {i+1}</b><br/>{captions[i]}</p>}<div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:14}}><button onClick={()=>downloadPostGraphic(i)} style={{border:0,borderRadius:9,padding:"9px 11px",background:"linear-gradient(110deg,#6525e8,#bb24d2)",color:"#fff",fontSize:11,fontWeight:800,cursor:"pointer",display:"flex",alignItems:"center",gap:6}}><ArrowDownToLine size={13}/> Download SVG graphic</button>{captions[i]&&<button onClick={()=>copyCaption(i)} style={{border:"1px solid rgba(67,217,255,.55)",borderRadius:9,padding:"9px 11px",background:"rgba(9,12,47,.86)",color:"#f48aff",fontSize:11,fontWeight:800,cursor:"pointer"}}>Copy caption</button>}</div></article>)}</div>}

    {active==="calendar"&&<section style={{...card,padding:20}}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",marginBottom:14}}><h2 style={{fontSize:18,margin:0}}>Your 30-day content calendar</h2><button onClick={exportCalendar} style={{border:0,borderRadius:9,padding:"10px 13px",background:"linear-gradient(110deg,#6525e8,#bb24d2)",color:"#fff",fontSize:11,fontWeight:800,cursor:"pointer",display:"flex",alignItems:"center",gap:7}}><ArrowDownToLine size={14}/> Export calendar CSV</button></div><div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:9}}>{calendar.map((x,i)=><article key={i} style={{border:"1px solid rgba(111,111,205,.42)",borderRadius:11,padding:13,display:"flex",gap:11}}><b style={{fontSize:12,color:"#6948db",minWidth:35}}>Day {x.day??i+1}</b><div><b style={{fontSize:12}}>{x.topic}</b><div style={{fontSize:10,color:"#aeb8df",marginTop:4}}>{x.post_type} · Caption {x.caption_number}</div></div></article>)}</div></section>}

    {active==="campaigns"&&<div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:14}}>{campaigns.map((x,i)=><article key={i} style={{...card,padding:20}}><div style={{fontSize:10,color:"#7653df",fontWeight:800}}>CAMPAIGN 0{i+1}</div><h2 style={{fontSize:18,margin:"12px 0"}}>{x.name}</h2><p style={{fontSize:12,lineHeight:1.6,color:"#d5d8f4"}}><b>Objective</b><br/>{x.objective}</p><p style={{fontSize:12,lineHeight:1.6,color:"#d5d8f4"}}><b>Execution</b><br/>{x.execution}</p></article>)}</div>}

    {active==="assistant"&&<section style={{...card,padding:20,maxWidth:900}}><div style={{display:"flex",alignItems:"center",gap:12,paddingBottom:15,borderBottom:"1px solid #eeedf5"}}><div style={{width:42,height:42,borderRadius:13,background:"linear-gradient(135deg,#6946e8,#d44bb6)",color:"#fff",display:"grid",placeItems:"center"}}><Sparkles size={21}/></div><div><b style={{fontSize:14}}>SocialBoost AI Implementation Assistant</b><div style={{fontSize:10,color:"#16865a",marginTop:4}}>Available · Connected to your purchased package</div></div></div><div style={{display:"grid",gap:12,padding:"18px 0",maxHeight:440,overflowY:"auto"}}>{messages.map((m,i)=><div key={i} style={{justifySelf:m.role==="user"?"end":"start",maxWidth:"88%",padding:14,borderRadius:14,background:m.role==="user"?"#6848df":"#f3f1fa",color:m.role==="user"?"#fff":"#303653",fontSize:12,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{m.text}</div>)}{asking&&<div style={{fontSize:11,color:"#7b7f96"}}>Your assistant is preparing a response…</div>}</div><form onSubmit={askAssistant} style={{display:"grid",gap:10}}><textarea value={request} onChange={e=>setRequest(e.target.value)} rows={3} maxLength={5000} placeholder="Ask for a caption revision, campaign plan, posting checklist, or implementation help…" style={{width:"100%",resize:"vertical",border:"1px solid rgba(67,217,255,.55)",borderRadius:12,padding:13,font:"inherit",fontSize:12}}/><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}><span style={{fontSize:10,color:"#898da1"}}>Your assistant uses your package details as context.</span><button disabled={asking||!request.trim()} style={{border:0,borderRadius:10,padding:"11px 16px",background:"linear-gradient(110deg,#6525e8,#bb24d2)",color:"#fff",fontWeight:800,cursor:"pointer",opacity:asking ? 0.6 : 1}}>{asking?"Working…":"Send request"}</button></div>{chatError&&<p role="alert" style={{color:"#ad3449",fontSize:11}}>{chatError}</p>}</form></section>}
    {actionNotice&&<div role="status" style={{position:"fixed",right:20,bottom:20,zIndex:20,maxWidth:340,padding:"12px 16px",borderRadius:12,background:"#202044",color:"#fff",fontSize:12,boxShadow:"0 8px 30px rgba(20,15,60,.2)"}}>{actionNotice}<button onClick={()=>setActionNotice("")} aria-label="Dismiss notification" style={{marginLeft:12,border:0,background:"transparent",color:"#fff",fontWeight:800,cursor:"pointer"}}>×</button></div>}\n    <footer style={{marginTop:24,fontSize:10,color:"#aab1d8",display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><span>SocialBoost AI · Your content, your workspace</span><span>Publishing and scheduling require authorized platform connections.</span></footer>
   </section>
  </div>
  <style jsx>{`@media(max-width:850px){main>div{grid-template-columns:1fr!important}aside{border-right:0!important;border-bottom:1px solid rgba(68,220,255,.5)!important;padding:13px!important;gap:12px!important}aside a{color:#fff!important}aside nav button:not([style*="linear-gradient"]){color:#eceaff!important}aside small{color:#c9c4ec!important}aside nav button{transition:all .2s ease;text-shadow:0 0 10px rgba(81,221,255,.25)}section h2{color:#fff!important;text-shadow:none!important;line-height:1.35!important;letter-spacing:normal!important;transform:none!important}section article b,section article strong{color:#fff}section p,section article{line-height:1.55}section h1,section h2,section h3{font-kerning:normal;font-synthesis:none}section input,section textarea{background:rgba(8,11,42,.9)!important;color:#fff!important;border-color:rgba(56,218,255,.55)!important}section button{transition:filter .18s ease,box-shadow .18s ease}section button:hover{filter:brightness(1.18);box-shadow:0 0 18px rgba(52,211,255,.25)}aside>div{color:#fff}aside nav{display:flex!important;overflow-x:auto}aside nav button{white-space:nowrap!important;flex-shrink:0}aside>div:nth-child(2),aside>div:last-child{display:none!important}aside>div:nth-last-child(2){display:none!important}}@media(max-width:620px){section>header>div:last-child{width:100%;flex-wrap:wrap}section>div[style*=grid-template-columns]{grid-template-columns:1fr!important}section .resource-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}section article{min-width:0}}`}</style>
 </main>;
}
