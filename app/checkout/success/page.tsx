"use client";

import {useEffect,useMemo,useState} from "react";
import {Activity,ArrowDownToLine,ArrowUpRight,BarChart3,Bell,CalendarDays,CheckCircle2,ChevronDown,ChevronRight,CircleHelp,Clock3,FileText,FolderOpen,Image as ImageIcon,LayoutDashboard,LogOut,Megaphone,MessageCircle,PenLine,Rocket,Sparkles,Target,TrendingUp,Users,WandSparkles} from "lucide-react";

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

 function postGraphicDataUrl(index:number){
  const post=posts[index];
  const esc=(value:unknown)=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[char]||char));
  const themes=[
   {bg:"#08090f",a:"#f3a51b",b:"#bd1827",tag:"PROMOTIONAL CAMPAIGN",symbol:"↗"},
   {bg:"#05251b",a:"#f2d477",b:"#168b58",tag:"30-DAY CONTENT CALENDAR",symbol:"▦"},
   {bg:"#061b46",a:"#f7d36c",b:"#1674d7",tag:"SOCIAL MEDIA CAPTIONS",symbol:"“"},
   {bg:"#26005d",a:"#ff79d7",b:"#7b39e8",tag:"SOCIAL POST CONCEPTS",symbol:"✦"},
   {bg:"#f6f2ff",a:"#7b3ce2",b:"#b18aff",tag:"GROW YOUR BUSINESS",symbol:"$"}
  ];
  const t=themes[index%themes.length];
  const heading=esc(post?.title||"Social post concept");
  const hook=esc(post?.hook||"Create content that connects with your audience.");
  const brand=esc(title).slice(0,32);
  const platform=esc(post?.platform||"SOCIAL MEDIA").toUpperCase();
  const headingSize=heading.length>28?48:62;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+t.bg+'"/><stop offset="1" stop-color="'+t.b+'"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+t.a+'"/><stop offset="1" stop-color="'+t.b+'"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="24"/></filter></defs><rect width="1080" height="1080" rx="48" fill="url(#bg)"/><circle cx="880" cy="210" r="250" fill="'+t.a+'" opacity=".16" filter="url(#glow)"/><circle cx="120" cy="900" r="300" fill="'+t.b+'" opacity=".28" filter="url(#glow)"/><path d="M-80 820 Q240 580 510 790 T1180 690" fill="none" stroke="'+t.a+'" stroke-width="12" opacity=".7"/><path d="M-60 870 Q240 630 520 840 T1160 740" fill="none" stroke="#fff" stroke-width="3" opacity=".45"/><g opacity=".16" stroke="#fff" fill="none"><path d="M710 80h250v250H710zM760 130h150v150H760z"/><path d="M80 600h210v210H80z"/></g><rect x="66" y="65" width="948" height="950" rx="38" fill="none" stroke="#ffffff" stroke-opacity=".22" stroke-width="3"/><rect x="94" y="90" width="18" height="18" rx="9" fill="'+t.a+'"/><text x="132" y="110" font-family="Arial,sans-serif" font-size="25" font-weight="800" letter-spacing="5" fill="#fff">'+brand+'</text><text x="132" y="165" font-family="Arial,sans-serif" font-size="17" font-weight="700" letter-spacing="6" fill="'+t.a+'">'+t.tag+'</text><path d="M132 190H470" stroke="'+t.a+'" stroke-width="5" stroke-linecap="round"/><text x="130" y="340" font-family="Arial,sans-serif" font-size="'+headingSize+'" font-weight="900" fill="#fff">'+heading.slice(0,34)+'</text><text x="130" y="405" font-family="Arial,sans-serif" font-size="26" font-weight="700" letter-spacing="2" fill="'+t.a+'">PLAN · CREATE · CONNECT</text><g transform="translate(650 470)"><circle r="210" fill="'+t.a+'" opacity=".13"/><circle r="165" fill="none" stroke="'+t.a+'" stroke-width="5" opacity=".8"/><circle r="125" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M-90 75 L-25 -35 L35 10 L125 -125" fill="none" stroke="'+t.a+'" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M65 -125h60v60" fill="none" stroke="'+t.a+'" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><rect x="-155" y="115" width="55" height="70" rx="10" fill="'+t.a+'"/><rect x="-70" y="75" width="55" height="110" rx="10" fill="#fff" opacity=".85"/><rect x="15" y="35" width="55" height="150" rx="10" fill="'+t.b+'"/><rect x="100" y="-10" width="55" height="195" rx="10" fill="'+t.a+'"/></g><rect x="126" y="690" width="825" height="160" rx="26" fill="#fff" fill-opacity=".10" stroke="#fff" stroke-opacity=".26" stroke-width="2"/><foreignObject x="158" y="720" width="760" height="110"><div xmlns="http://www.w3.org/1999/xhtml" style="font:600 31px/1.35 Arial,sans-serif;color:#fff">'+hook.slice(0,110)+'</div></foreignObject><rect x="126" y="890" width="430" height="70" rx="35" fill="url(#gold)"/><text x="160" y="935" font-family="Arial,sans-serif" font-size="23" font-weight="900" letter-spacing="2" fill="'+(index%5===4?"#21133d":"#10101a")+'">'+platform+' · READY TO POST</text><text x="920" y="955" text-anchor="end" font-family="Arial,sans-serif" font-size="24" font-weight="800" fill="#fff">SOCIALBOOST AI</text></svg>';
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
 }
 function downloadPostGraphic(index:number){
  const post=posts[index];if(!post)return;
  const link=document.createElement("a");
  link.href=postGraphicDataUrl(index);link.download="socialboost-post-"+String(index+1).padStart(2,"0")+".svg";
  document.body.appendChild(link);link.click();link.remove();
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

 if(loading||loadError||!pkg){
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#f6f6fb",fontFamily:"Arial,sans-serif",color:"#17152c"}}><section style={{maxWidth:520,padding:30,textAlign:"center",background:"#fff",border:"1px solid #e7e7f0",borderRadius:18,boxShadow:"0 8px 35px #21104412"}}><div style={{fontSize:12,fontWeight:900,letterSpacing:2,color:"#6425ca"}}>SOCIALBOOST AI CUSTOMER STUDIO</div><h1>{loading?"Preparing your customer dashboard":loadError?"We couldn't load your package":"Payment session missing"}</h1><p style={{color:"#666176",lineHeight:1.6}}>{loading?"Verifying your payment and loading your purchased content…":loadError||"Please reopen the secure return link from your Stripe checkout."}</p>{loadError&&<button onClick={()=>window.location.reload()} style={{padding:"12px 18px",border:0,borderRadius:10,background:"#6524c7",color:"#fff",fontWeight:700}}>Try again</button>}</section></main>;
 }
 if(!dashboardOpen){
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:22,backgroundColor:"#080521",backgroundImage:"linear-gradient(145deg,rgba(8,4,35,.78),rgba(18,5,53,.72)),url(/cyberpunk-hologram.svg)",backgroundSize:"cover",backgroundPosition:"center",color:"#fff",fontFamily:"Arial,sans-serif"}}>
   <section style={{width:"min(100%,620px)",padding:20,borderRadius:24,border:"1px solid rgba(81,221,255,.65)",background:"rgba(12,8,48,.91)",boxShadow:"0 0 55px rgba(112,48,255,.28)",textAlign:"center"}}>
    <div style={{fontSize:11,fontWeight:900,letterSpacing:2,color:"#80eaff"}}>SOCIALBOOST AI · SECURE DELIVERY</div>
    <div style={{position:"relative",overflow:"hidden",borderRadius:17,margin:"15px auto",maxWidth:430,aspectRatio:"1 / 1",background:"#17083e"}}><img src="/socialboost-preview-folder.webp" alt="Your SocialBoost AI preview package cover" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/><div style={{position:"absolute",left:12,right:12,bottom:12,padding:11,borderRadius:12,background:"rgba(28,8,65,.82)",border:"1px solid rgba(255,255,255,.4)",fontWeight:900,letterSpacing:1}}>📁 YOUR PACKAGE FOLDER · UNLOCKED</div></div>
    <div style={{display:"inline-flex",alignItems:"center",gap:7,padding:"8px 13px",borderRadius:30,background:"rgba(14,137,91,.18)",border:"1px solid rgba(77,255,180,.6)",color:"#8affca",fontSize:11,fontWeight:900}}>✓ PAYMENT APPROVED · ACCESS GRANTED</div>
    <h1 style={{fontSize:27,lineHeight:1.2,margin:"16px 0 8px"}}>Your content folder is unlocked.</h1>
    <p style={{fontSize:13,lineHeight:1.65,color:"#d1d3f3",margin:"0 auto 16px",maxWidth:450}}>Stripe confirmed your payment. Your complete package is now available, including all post concepts, captions, the 30-day calendar, campaign ideas and downloads.</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:9,textAlign:"left",margin:"0 auto 18px",maxWidth:440}}>{[["12","Post concepts"],["12","Captions"],["30","Calendar days"],["5","Campaign ideas"]].map(([n,label])=><div key={label} style={{padding:12,borderRadius:11,background:"rgba(255,255,255,.07)",border:"1px solid rgba(91,213,255,.25)"}}><b style={{display:"block",fontSize:21,color:"#f6a6ff"}}>{n}</b><span style={{fontSize:11,color:"#e2e2ff"}}>{label}</span></div>)}</div>
    <button onClick={()=>setDashboardOpen(true)} style={{width:"100%",maxWidth:440,border:0,borderRadius:12,padding:"15px 18px",background:"linear-gradient(100deg,#6545e8,#d13fba)",boxShadow:"0 0 25px rgba(196,65,255,.28)",color:"#fff",fontSize:14,fontWeight:900,cursor:"pointer"}}>Open my customer dashboard →</button>
    <p style={{fontSize:10,color:"#9fa8d8",margin:"12px 0 0"}}>Your full content remains protected behind this verified payment session.</p>
   </section>
  </main>;
 }
 const panel:React.CSSProperties={background:"#fff",border:"1px solid #e7e7f0",borderRadius:17,boxShadow:"0 3px 12px rgba(31,27,73,.055)"};
 const paleIcon:React.CSSProperties={width:42,height:42,borderRadius:14,display:"grid",placeItems:"center",background:"#f0eaff",color:"#6425ca",flexShrink:0};
 const Stat=({icon:Icon,label,value,sub}:{icon:typeof Users;label:string;value:string;sub:string})=><div className="sb-stat" style={{...panel,padding:"17px 18px",display:"flex",alignItems:"center",gap:13,minWidth:0}}><div style={paleIcon}><Icon size={21}/></div><div style={{minWidth:0}}><strong style={{display:"block",fontSize:27,lineHeight:1.05,color:"#17152c"}}>{value}</strong><div style={{fontSize:13,color:"#26243b",marginTop:4}}>{label}</div><div style={{fontSize:11,color:"#18834c",fontWeight:700,marginTop:5}}>✓ {sub}</div></div></div>;
 return <main className="sb-dashboard">
  <aside className="sb-sidebar"><a href="/" className="sb-brand"><span className="sb-brand-icon"><Rocket size={23}/></span><span><b>SocialBoost AI</b><small>AI Social Media Content Studio</small></span></a><div className="sb-side-label">YOUR WORKSPACE</div>
   <nav className="sb-nav">{nav.map(item=>{const Icon=item.icon;return <button key={item.id} onClick={()=>setActive(item.id)} className={active===item.id?"active":""}><Icon size={21}/><span>{item.id==="content"?"Content Library":item.id==="calendar"?"Content Calendar":item.id==="assistant"?"AI Assistant":item.label}</span></button>;})}</nav>
   <div className="sb-side-package"><div className="sb-package-heading"><span><CheckCircle2 size={22}/></span><div><b>Starter Package</b><small>Paid – Unlocked</small></div></div>
    {[[posts.length+" Post Concepts"],[captions.length+" Captions"],[calendar.length+"-Day Calendar"],[campaigns.length+" Campaign Ideas"]].map((x,i)=><div className="sb-check" key={i}><CheckCircle2 size={15}/>{x[0]}</div>)}
    <button className="sb-download-side" onClick={downloadPackage}><ArrowDownToLine size={17}/> Download Full Package</button></div>
   <div className="sb-help"><CircleHelp size={24}/><div><b>Need Help?</b><small>Contact Support</small></div></div>
  </aside>
  <div className="sb-main"><header className="sb-topbar"><div className="sb-top-actions"><button className="sb-bell" aria-label="Notifications" onClick={()=>setActionNotice("You're all caught up.")}><Bell size={21}/><i/></button>
   <button className="sb-profile" onClick={()=>setProfileOpen(v=>!v)} aria-expanded={profileOpen}><span className="sb-avatar">{initials}</span><span className="sb-profile-copy"><b>{title}</b><small>{pkg?.email||"Customer profile"}</small></span><ChevronDown size={16}/></button>
   {profileOpen&&<div className="sb-profile-menu"><b>{title}</b><small>{pkg?.email||"Your SocialBoost AI account"}</small><button onClick={()=>{setProfileOpen(false);setActionNotice("Profile settings will be available here soon.");}}>Profile settings</button><button onClick={()=>{setProfileOpen(false);setActionNotice("Your package is securely saved in this session.");}}>Account details</button></div>}
  </div></header>
  <div className="sb-content"><div className="sb-welcome-row"><div><div className="sb-eyebrow">SOCIALBOOST AI · CUSTOMER STUDIO</div><h1>Welcome back, {title}! <span>👋</span></h1><p>Your AI-generated social media package is ready and unlocked.</p></div><div className="sb-paid"><CheckCircle2 size={19}/> Package Paid – Unlocked</div></div>
   <div className="sb-stats"><Stat icon={ImageIcon} value={String(posts.length)} label="Post Concepts" sub="Unlocked"/><Stat icon={MessageCircle} value={String(captions.length)} label="Captions" sub="Unlocked"/><Stat icon={CalendarDays} value={String(calendar.length)} label="Day Calendar" sub="Unlocked"/><Stat icon={Megaphone} value={String(campaigns.length)} label="Campaign Ideas" sub="Unlocked"/></div>
   {active==="overview"&&<>
    <div className="sb-overview-grid"><section className="sb-package-panel" style={panel}><div className="sb-section-title"><span className="sb-title-icon"><FolderOpen size={22}/></span><div><h2>Your Content Package</h2><p>Access, review, and download your complete content.</p></div></div>
     <div className="sb-package-links"><button onClick={()=>setActive("content")}><ImageIcon size={20}/><b>Social Post Concepts ({posts.length})</b><span>View & Download</span><ChevronRight size={18}/></button><button onClick={()=>setActive("content")}><MessageCircle size={20}/><b>Captions ({captions.length})</b><span>Copy & Use</span><ChevronRight size={18}/></button><button onClick={()=>setActive("calendar")}><CalendarDays size={20}/><b>30-Day Content Calendar</b><span>View Calendar</span><ChevronRight size={18}/></button><button onClick={()=>setActive("campaigns")}><Megaphone size={20}/><b>Campaign Ideas ({campaigns.length})</b><span>View Campaigns</span><ChevronRight size={18}/></button></div>
     <button className="sb-primary-download sb-package-download" onClick={downloadPackage}><ArrowDownToLine size={18}/> Download Complete Package (All Files)</button></section>
    <div className="sb-right-stack"><section className="sb-growth-banner"><div><h2>Use Your Content<br/>Grow Your Business</h2><ul><li>Post consistently</li><li>Engage your audience</li><li>Drive more customers</li></ul></div><div className="sb-rocket-art"><Rocket size={94}/><TrendingUp size={52}/></div></section>
     <section className="sb-assistant-promo" style={panel}><span className="sb-title-icon"><Sparkles size={23}/></span><div><h2>AI Implementation Assistant</h2><p>Get personalized help to put your content into action.</p><button onClick={()=>setActive("assistant")}>Chat with AI Assistant <ArrowUpRight size={17}/></button></div></section></div></div>
    <div className="sb-bottom-grid"><section className="sb-recent" style={panel}><div className="sb-list-heading"><h2><ImageIcon size={20}/> Recent Content</h2><button onClick={()=>setActive("content")}>View all <ChevronRight size={15}/></button></div><div className="sb-recent-grid">{posts.slice(0,3).map((post,i)=><button className="sb-post-tile" key={i} onClick={()=>setActive("content")}><div className="sb-post-art"><img src={postGraphicDataUrl(i)} alt={"Generated social graphic: "+(post.title||"Post concept")} /></div><b>{post.title||"Social post concept"}</b><small>{post.platform||"Social media"} · Post {i+1}</small></button>)}</div></section>
     <section className="sb-upcoming" style={panel}><div className="sb-list-heading"><h2><CalendarDays size={20}/> Upcoming Posts (Next 7 Days)</h2><button onClick={()=>setActive("calendar")}>Calendar <ChevronRight size={15}/></button></div><div className="sb-upcoming-list">{calendar.slice(0,7).map((item,i)=><div className="sb-upcoming-row" key={i}><span className="sb-empty-check"/><div><b>Day {item.day??i+1} – {item.topic||"Scheduled content"}</b><small>{item.post_type||"Social post"} · Caption {item.caption_number??i+1}</small></div><span className={"sb-platform p"+i}>{(posts[i]?.platform||"Social").slice(0,14)}</span></div>)}</div></section></div>
   </>}
   {active==="content"&&<section className="sb-inner-panel" style={panel}><div className="sb-inner-heading"><div><h2>Content Library</h2><p>Your ready-to-use post concepts and captions.</p></div><button className="sb-primary-download" onClick={downloadPackage}><ArrowDownToLine size={17}/> Download package</button></div><div className="sb-content-list">{posts.map((post,i)=><article className="sb-content-item" key={i}><div className="sb-content-thumb"><img src={postGraphicDataUrl(i)} alt={"Generated graphic for "+(post.title||"post concept")} /></div><div className="sb-content-copy"><small>POST CONCEPT {String(i+1).padStart(2,"0")} · {post.platform||"SOCIAL"}</small><h3>{post.title||"Post concept"}</h3><p>{post.hook}</p><div className="sb-visual-direction"><b>Visual direction</b><br/>{post.visual_direction}</div>{captions[i]&&<p><b>Caption {i+1}</b><br/>{captions[i]}</p>}<div className="sb-inline-actions"><button onClick={()=>downloadPostGraphic(i)}><ArrowDownToLine size={14}/> Download graphic</button>{captions[i]&&<button onClick={()=>copyCaption(i)}>Copy caption</button>}</div></div></article>)}</div></section>}
   {active==="calendar"&&<section className="sb-inner-panel" style={panel}><div className="sb-inner-heading"><div><h2>30-Day Content Calendar</h2><p>Your posting plan, organized day by day.</p></div><button className="sb-primary-download" onClick={exportCalendar}><ArrowDownToLine size={17}/> Export calendar</button></div><div className="sb-calendar-grid">{calendar.map((item,i)=><article key={i}><span>DAY {item.day??i+1}</span><b>{item.topic||"Content idea"}</b><small>{item.post_type||"Social post"} · Caption {item.caption_number??i+1}</small></article>)}</div></section>}
   {active==="campaigns"&&<section className="sb-inner-panel" style={panel}><div className="sb-inner-heading"><div><h2>Campaign Ideas</h2><p>Promotional ideas designed around your business.</p></div></div><div className="sb-campaign-grid">{campaigns.map((item,i)=><article key={i}><span>CAMPAIGN {String(i+1).padStart(2,"0")}</span><h3>{item.name}</h3><p><b>Objective</b><br/>{item.objective}</p><p><b>Execution</b><br/>{item.execution}</p></article>)}</div></section>}
   {active==="assistant"&&<section className="sb-inner-panel sb-chat-panel" style={panel}><div className="sb-inner-heading"><div><h2>AI Implementation Assistant</h2><p>Your content-aware assistant is ready to help.</p></div><span className="sb-online"><i/> Online</span></div><div className="sb-chat-messages">{messages.map((m,i)=><div key={i} className={"sb-chat-bubble "+m.role}>{m.text}</div>)}{asking&&<div className="sb-chat-bubble assistant">Preparing your response…</div>}</div><form onSubmit={askAssistant} className="sb-chat-form"><textarea value={request} onChange={e=>setRequest(e.target.value)} rows={3} maxLength={5000} placeholder="Ask for a caption revision, campaign plan, posting checklist, or implementation help…"/><div><small>Your assistant uses your package details as context.</small><button disabled={asking||!request.trim()}>{asking?"Working…":"Send request"}</button></div>{chatError&&<p role="alert">{chatError}</p>}</form></section>}
   {actionNotice&&<div role="status" className="sb-toast">{actionNotice}<button onClick={()=>setActionNotice("")} aria-label="Dismiss notification">×</button></div>}<footer className="sb-footer"><span>SocialBoost AI · Your content, your workspace</span><span>Publishing and scheduling require authorized platform connections.</span></footer>
  </div></div></main>;
}
