"use client";

import {useEffect,useMemo,useState} from "react";
import {Activity,ArrowDownToLine,ArrowUpRight,BarChart3,Bell,CalendarDays,CheckCircle2,ChevronDown,ChevronRight,CircleHelp,Clock3,FileText,FolderOpen,Image as ImageIcon,LayoutDashboard,LogOut,Megaphone,MessageCircle,PenLine,Link2,Rocket,Sparkles,Target,TrendingUp,Users,WandSparkles} from "lucide-react";

type Post={title?:string;platform?:string;hook?:string;visual_direction?:string};
type CalendarItem={day?:number;post_type?:string;topic?:string;caption_number?:number};
type Campaign={name?:string;objective?:string;execution?:string};
type PackageData={business_name?:string;business_description?:string;industry?:string;email?:string;website?:string;services?:string|string[];special_offer?:string;target_audience?:string;brand_voice?:string;content_goals?:string;generated_content?:{post_concepts?:Post[];captions?:string[];calendar?:CalendarItem[];campaign_ideas?:Campaign[]}};
type Message={role:"assistant"|"user";text:string};

const nav=[{id:"overview",label:"Overview",icon:LayoutDashboard},{id:"social",label:"Social Accounts",icon:Link2},{id:"content",label:"Content library",icon:FolderOpen},{id:"calendar",label:"Content calendar",icon:CalendarDays},{id:"campaigns",label:"Campaigns",icon:Target},{id:"assistant",label:"AI assistant",icon:Sparkles}];

export default function CheckoutSuccess(){
 const [sessionId,setSessionId]=useState("");
 const [pkg,setPkg]=useState<PackageData|null>(null);
 const [active,setActive]=useState("overview");
 const [loading,setLoading]=useState(true);
 const [loadError,setLoadError]=useState("");
 const [request,setRequest]=useState("");
 const [messages,setMessages]=useState<Message[]>([{role:"assistant",text:"Hi! I’m your SocialBoost AI marketing partner. I’ve got your business and content package ready. We can work through ideas together—edit a caption, improve a post, plan a campaign, or talk through your next marketing move. What would you like to start with?"}]);
 const [asking,setAsking]=useState(false);
 const [chatError,setChatError]=useState("");
 const [downloadMenu,setDownloadMenu]=useState(false);
 const [actionNotice,setActionNotice]=useState("");
 const [profileOpen,setProfileOpen]=useState(false);
 const [dashboardOpen,setDashboardOpen]=useState(false);
 const [completedDays,setCompletedDays]=useState<number[]>([]);
 const [socialStatus,setSocialStatus]=useState<"loading"|"connected"|"not_connected"|"error">("loading");
 const [socialMessage,setSocialMessage]=useState("");
 const [socialAccounts,setSocialAccounts]=useState<{id:string;name:string;tasks:string[];instagram:{id:string;username:string|null}|null}[]>([]);
 const [accountsLoading,setAccountsLoading]=useState(false);
 const [accountsError,setAccountsError]=useState("");
 const [selectedPageId,setSelectedPageId]=useState("");
 const [publishMessage,setPublishMessage]=useState("Welcome to Vibrant Enterprise! We’re excited to connect with our community. Follow our Page for updates, news, and more.");
 const [publishApproved,setPublishApproved]=useState(false);
 const [publishing,setPublishing]=useState(false);
 const [publishResult,setPublishResult]=useState("");
 const [publishError,setPublishError]=useState("");

 useEffect(()=>{const params=new URLSearchParams(window.location.search);setSessionId(params.get("session_id")||"");setSocialMessage(params.get("social_message")||"");},[]);
 useEffect(()=>{
  if(!sessionId)return;
  let cancelled=false;
  (async()=>{try{const response=await fetch("/api/social/meta/status?session_id="+encodeURIComponent(sessionId),{cache:"no-store"});const data=await response.json() as {connected?:boolean;error?:string};if(!response.ok)throw new Error(data.error||"Unable to check connection.");if(!cancelled)setSocialStatus(data.connected?"connected":"not_connected");}catch{if(!cancelled)setSocialStatus("error");}})();
  return ()=>{cancelled=true;};
 },[sessionId]);
 useEffect(()=>{
  if(!sessionId||socialStatus!=="connected")return;
  let cancelled=false;
  (async()=>{setAccountsLoading(true);setAccountsError("");try{const response=await fetch("/api/social/meta/accounts?session_id="+encodeURIComponent(sessionId),{cache:"no-store"});const data=await response.json() as {pages?:{id:string;name:string;tasks:string[];instagram:{id:string;username:string|null}|null}[];error?:string};if(!response.ok)throw new Error(data.error||"Could not discover business accounts.");if(!cancelled){const pages=data.pages||[];setSocialAccounts(pages);const preferred=pages.find(page=>page.name.trim().toLowerCase()==="vibrant enterprise");if(preferred)setSelectedPageId(preferred.id);}}catch(error){if(!cancelled)setAccountsError(error instanceof Error?error.message:"Account discovery failed.");}finally{if(!cancelled)setAccountsLoading(false);}})();
  return ()=>{cancelled=true;};
 },[sessionId,socialStatus]);
 useEffect(()=>{
  if(!sessionId)return;
  try{const saved=JSON.parse(localStorage.getItem("socialboost-progress-"+sessionId)||"[]");if(Array.isArray(saved))setCompletedDays(saved.filter((n):n is number=>Number.isInteger(n)&&n>0&&n<=30));}catch{setCompletedDays([]);}
 },[sessionId]);
 function toggleCalendarDay(day:number){
  setCompletedDays(current=>{const next=current.includes(day)?current.filter(value=>value!==day):[...current,day];
   try{if(sessionId)localStorage.setItem("socialboost-progress-"+sessionId,JSON.stringify(next));}catch{}
   return next;
  });
 }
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

 async function publishMetaPost(){
  if(!sessionId||!selectedPageId||!publishApproved||!publishMessage.trim()||publishing)return;
  const selected=socialAccounts.find(account=>account.id===selectedPageId);
  if(!selected)return;
  setPublishing(true);setPublishError("");setPublishResult("");
  try{
   const response=await fetch("/api/social/meta/publish",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:sessionId,page_id:selectedPageId,message:publishMessage.trim()})});
   const data=await response.json() as {id?:string;error?:string};
   if(!response.ok||!data.id)throw new Error(data.error||"Meta could not publish this post.");
   setPublishResult("Published successfully to "+selected.name+". Post ID: "+data.id);
   setPublishApproved(false);
  }catch(error){setPublishError(error instanceof Error?error.message:"Publishing failed. Please try again.");}
  finally{setPublishing(false);}
 }

 async function askAssistant(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!request.trim()||!sessionId||asking)return;
  const userText=request.trim();setMessages(old=>[...old,{role:"user",text:userText}]);setRequest("");setAsking(true);setChatError("");
  try{
   const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session_id:sessionId,message:userText,history:[...messages,{role:"user" as const,text:userText}].map(({role,text})=>({role,text}))})});
   const data=await response.json() as {answer?:string;error?:string};
   if(!response.ok||!data.answer)throw new Error(data.error||"The assistant couldn't respond.");
   setMessages(old=>[...old,{role:"assistant",text:data.answer!}]);
  }catch(error){setChatError(error instanceof Error?error.message:"Please try again.");}
  finally{setAsking(false);}
 }

 function postGraphicDataUrl(index:number){
  const post=posts[index];
  const esc=(value:unknown)=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[char]||char));
  const industry=[pkg?.industry,pkg?.business_description,pkg?.services].flat().filter(Boolean).join(" ").toLowerCase();
  const profiles=[
   {keys:["car wash","carwash","automotive","auto detailing","vehicle detailing","auto service","car care","vehicle"],bg:"#061b38",a:"#71e3ff",b:"#1767c7",label:"AUTOMOTIVE & CAR CARE",icon:"car"},
   {keys:["clean","janitorial","maid"],bg:"#061d34",a:"#ffd447",b:"#0c9c91",label:"CLEANING SERVICES",icon:"clean"},
   {keys:["health","medical","patient","clinic","dental","care"],bg:"#062a49",a:"#49d8e8",b:"#2373cf",label:"HEALTH & WELLNESS",icon:"health"},
   {keys:["restaurant","food","cafe","bakery","catering"],bg:"#32120b",a:"#ffc45c",b:"#bb3e25",label:"FOOD & HOSPITALITY",icon:"food"},
   {keys:["real estate","realtor","property","mortgage"],bg:"#071d3c",a:"#f4c76a",b:"#3177b8",label:"REAL ESTATE",icon:"home"},
   {keys:["fitness","gym","training","sports"],bg:"#11162e",a:"#b5f36c",b:"#6a39c8",label:"FITNESS & TRAINING",icon:"fitness"},
   {keys:["beauty","salon","spa","barber","skin"],bg:"#310d3b",a:"#ffb0d9",b:"#a13cc7",label:"BEAUTY & PERSONAL CARE",icon:"beauty"},
   {keys:["retail","shop","store","ecommerce"],bg:"#201044",a:"#ffcf6d",b:"#7443d8",label:"RETAIL & E-COMMERCE",icon:"retail"}
  ];
  const profile=profiles.find(p=>p.keys.some(k=>industry.includes(k)))||{bg:"#100b36",a:"#f3c96a",b:"#743fe0",label:(pkg?.industry||"BUSINESS").toUpperCase().slice(0,28),icon:"growth"};
  const heading=esc(post?.title||"Social post concept").slice(0,52);
  const hook=esc(post?.hook||"Create content that connects with your audience.").slice(0,180);
  const brand=esc(title).slice(0,38);
  const platform=esc(post?.platform||"SOCIAL MEDIA").toUpperCase().slice(0,20);
  const offer=esc(pkg?.special_offer||pkg?.services||pkg?.business_description||pkg?.industry||"Made for your customers").toString();
  const offerText=(Array.isArray(pkg?.services)?pkg.services.join(" · "):String(offer)).slice(0,80);
  const initials=esc(title.split(/\\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase()||"SB");
  const icon=profile.icon==="car"
   ? '<g transform="translate(700 400)"><path d="M-210 45l35-105q15-42 65-42h190q52 0 75 45l55 102q35 12 35 55v78q0 25-25 25h-30a65 65 0 0 1-130 0h-115a65 65 0 0 1-130 0h-30q-25 0-25-25V105q0-45 30-60z" fill="#fff" fill-opacity=".94" stroke="'+profile.a+'" stroke-width="12"/><path d="M-125 -85h190q24 0 37 28l40 75h-330l28-75q12-28 35-28z" fill="'+profile.b+'" stroke="'+profile.a+'" stroke-width="8"/><circle cx="-145" cy="180" r="38" fill="#101c37" stroke="'+profile.a+'" stroke-width="14"/><circle cx="145" cy="180" r="38" fill="#101c37" stroke="'+profile.a+'" stroke-width="14"/><path d="M-235 -150q-35-45 0-85M-180 -175q-30-40 0-75M190 -150q35-45 0-85M245 -175q30-40 0-75" fill="none" stroke="'+profile.a+'" stroke-width="12" stroke-linecap="round"/></g>'
   : profile.icon==="clean"
   ? '<g transform="translate(700 390)"><path d="M-80 -125h160l-12 70H-68z" fill="'+profile.a+'"/><rect x="-62" y="-55" width="124" height="215" rx="22" fill="#fff" opacity=".92"/><path d="M-25 -125v-45h95l30 30" fill="none" stroke="'+profile.a+'" stroke-width="24" stroke-linecap="round"/><path d="M-30 20h60M-30 65h60" stroke="'+profile.b+'" stroke-width="13" stroke-linecap="round"/></g>'
   : profile.icon==="health"
   ? '<g transform="translate(700 390)"><circle r="150" fill="'+profile.a+'" opacity=".13"/><rect x="-42" y="-135" width="84" height="270" rx="18" fill="'+profile.a+'"/><rect x="-135" y="-42" width="270" height="84" rx="18" fill="'+profile.a+'"/></g>'
   : profile.icon==="food"
   ? '<g transform="translate(700 390)" fill="none" stroke="'+profile.a+'" stroke-width="22" stroke-linecap="round"><path d="M-110 -140v130M-155 -140v75q0 40 45 40t45-40v-75M-110 -30v180M65 -140v290M65 -140q90 55 0 145"/></g>'
   : profile.icon==="home"
   ? '<g transform="translate(700 390)" fill="none" stroke="'+profile.a+'" stroke-width="24" stroke-linejoin="round"><path d="M-155 -10L0 -145 155 -10V145H-155z"/><path d="M-50 145V35H50V145M-95 10h45v45h-45zM50 10h45v45H50z"/></g>'
   : profile.icon==="fitness"
   ? '<g transform="translate(700 390)" stroke="'+profile.a+'" stroke-width="35" stroke-linecap="round"><path d="M-160 0H160M-120 -100v200M-75 -130v260M75 -130v260M120 -100v200"/></g>'
   : profile.icon==="beauty"
   ? '<g transform="translate(700 390)" fill="none" stroke="'+profile.a+'" stroke-width="20"><path d="M0 -160C35 -55 55 -35 160 0C55 35 35 55 0 160C-35 55 -55 35 -160 0C-55 -35 -35 -55 0 -160z"/><circle r="55"/></g>'
   : profile.icon==="retail"
   ? '<g transform="translate(700 390)" fill="none" stroke="'+profile.a+'" stroke-width="24" stroke-linejoin="round"><path d="M-125 -55h250l-22 200h-206z"/><path d="M-65 -55v-45q0-65 65-65t65 65v45"/></g>'
   : '<g transform="translate(700 390)" fill="none" stroke="'+profile.a+'" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M-145 110V-5h75v115M-35 110V-85h75v195M75 110V-145h75v255"/><path d="M-155 -110L-55 -175 25 -125 145 -205"/><path d="M95 -205h50v50"/></g>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+profile.bg+'"/><stop offset="1" stop-color="'+profile.b+'"/></linearGradient><linearGradient id="accent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+profile.a+'"/><stop offset="1" stop-color="'+profile.b+'"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="28"/></filter></defs><rect width="1080" height="1080" rx="48" fill="url(#bg)"/><circle cx="890" cy="230" r="300" fill="'+profile.a+'" opacity=".18" filter="url(#glow)"/><circle cx="100" cy="940" r="280" fill="'+profile.b+'" opacity=".35" filter="url(#glow)"/><path d="M-80 820 Q240 580 510 790 T1180 690" fill="none" stroke="'+profile.a+'" stroke-width="12" opacity=".75"/><path d="M-60 870 Q240 630 520 840 T1160 740" fill="none" stroke="#fff" stroke-width="3" opacity=".38"/><rect x="62" y="62" width="956" height="956" rx="38" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3"/><rect x="100" y="92" width="70" height="70" rx="20" fill="url(#accent)"/><text x="135" y="139" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="900" fill="#10152a">'+initials+'</text><text x="190" y="120" font-family="Arial,sans-serif" font-size="29" font-weight="900" letter-spacing="2" fill="#fff">'+brand+'</text><text x="190" y="158" font-family="Arial,sans-serif" font-size="17" font-weight="800" letter-spacing="4" fill="'+profile.a+'">'+esc(profile.label)+'</text><path d="M100 190H510" stroke="'+profile.a+'" stroke-width="5" stroke-linecap="round"/><text x="100" y="310" font-family="Arial,sans-serif" font-size="20" font-weight="900" letter-spacing="5" fill="'+profile.a+'">MADE FOR YOUR BUSINESS</text><foreignObject x="95" y="345" width="570" height="250"><div xmlns="http://www.w3.org/1999/xhtml" style="font:900 66px/1.05 Arial,sans-serif;color:#fff;letter-spacing:-2px">'+heading+'</div></foreignObject>'+icon+'<rect x="95" y="670" width="890" height="155" rx="26" fill="#fff" fill-opacity=".10" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><foreignObject x="130" y="695" width="820" height="110"><div xmlns="http://www.w3.org/1999/xhtml" style="font:600 31px/1.35 Arial,sans-serif;color:#fff">'+hook+'</div></foreignObject><text x="100" y="885" font-family="Arial,sans-serif" font-size="21" font-weight="800" letter-spacing="2" fill="'+profile.a+'">'+esc(offerText.toUpperCase())+'</text><rect x="95" y="920" width="440" height="68" rx="34" fill="url(#accent)"/><text x="125" y="965" font-family="Arial,sans-serif" font-size="22" font-weight="900" letter-spacing="2" fill="#10152a">'+platform+' · READY TO POST</text><text x="965" y="965" text-anchor="end" font-family="Arial,sans-serif" font-size="21" font-weight="900" fill="#fff">SOCIALBOOST AI</text></svg>';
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
  const graphics=posts.map((post,i)=>decodeURIComponent(postGraphicDataUrl(i).split(",")[1]||""));
  const postSections=posts.map((post,i)=>`<article class="post"><div class="art">${graphics[i]}</div><h2>${i+1}. ${esc(post.title)}</h2><p><b>Platform:</b> ${esc(post.platform)}</p><p><b>Hook:</b> ${esc(post.hook)}</p><p><b>Visual direction:</b> ${esc(post.visual_direction)}</p><p><b>Caption:</b><br/>${esc(captions[i]||"")}</p></article>`).join("");
  const calendarRows=calendar.map((x,i)=>`<label class="day-row"><input class="day-check" type="checkbox" data-day="${Number(x.day)||i+1}"><span class="day-copy"><b>Day ${esc(x.day||i+1)} · ${esc(x.topic||"Content idea")}</b><small>${esc(x.post_type||"Social post")} · Caption ${esc(x.caption_number||i+1)}</small></span><span class="day-status">Mark complete</span></label>`).join("");
  const campaignSections=campaigns.map((x,i)=>`<article><h3>${i+1}. ${esc(x.name)}</h3><p><b>Objective:</b> ${esc(x.objective)}</p><p><b>Execution:</b> ${esc(x.execution)}</p></article>`).join("");
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} - SocialBoost AI Package</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#182044;line-height:1.55;margin:0;background-color:#10102a;background-image:linear-gradient(135deg,rgba(9,8,35,.90),rgba(34,10,68,.84)),url("https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2200&q=85");background-size:cover;background-position:center;background-attachment:fixed}.wrap{max-width:1100px;margin:auto;padding:36px 20px}.hero{padding:48px;border-radius:24px;background:linear-gradient(120deg,rgba(5,47,34,.94),rgba(20,12,65,.91)),url("https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=85") center/cover;color:white;border:1px solid rgba(244,200,91,.5);box-shadow:0 18px 55px rgba(0,0,0,.25)}.hero h1{font-size:34px;margin:8px 0}.section{background:white;border:1px solid #e7e4f1;border-radius:18px;padding:26px;margin-top:22px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.post{border:1px solid #eceaf3;border-radius:14px;padding:16px;break-inside:avoid}.art svg{width:100%;height:auto;border-radius:10px}.post h2{font-size:18px}.post p,article p{font-size:14px}.art{margin-bottom:12px}table{border-collapse:collapse;width:100%;font-size:13px}td,th{border-bottom:1px solid #e8e6ef;text-align:left;padding:10px}th{background:#f5f2fc}.muted{color:#dcd4ff}.progress-track{height:10px;background:#ece8f3;border-radius:20px;overflow:hidden;margin:12px 0}.progress-fill{height:100%;width:0;background:linear-gradient(90deg,#16a36a,#65d69a);transition:width .2s}.progress-label{font-size:13px;font-weight:800;color:#19835a}.day-list{display:grid;gap:9px}.day-row{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e9e4f0;border-radius:12px;background:#fff;cursor:pointer}.day-row:has(input:checked){background:#effaf4;border-color:#8bd4ac}.day-check{width:20px;height:20px;accent-color:#16885a;flex:0 0 auto}.day-copy{display:grid;gap:3px;flex:1}.day-copy b{font-size:13px}.day-copy small{font-size:11px;color:#777}.day-status{font-size:10px;color:#16885a;font-weight:800}.day-row input:not(:checked)~.day-status{color:#777}@media(max-width:650px){.grid{grid-template-columns:1fr}.hero{padding:26px}}@media print{body{background:#fff}.wrap{max-width:none;padding:0}.section{break-inside:avoid}.hero{print-color-adjust:exact;-webkit-print-color-adjust:exact}.art{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><main class="wrap"><header class="hero"><div class="muted">SOCIALBOOST AI · STARTER PACKAGE</div><h1>${esc(title)}</h1><p>Your customized social media starter package</p><p>12 post concepts · 12 captions · 30-day calendar · 5 campaign ideas</p></header><section class="section"><h2>Your 12 post concepts and graphics</h2><div class="grid">${postSections}</div></section><section class="section" id="calendar"><h2>30-day progress calendar</h2><p>Check off each day as you publish or complete the planned content. Your progress is saved in this browser.</p><div class="progress-label" id="progress-label">0 of ${calendar.length} days completed · 0%</div><div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div><div class="day-list">${calendarRows}</div></section><section class="section"><h2>5 promotional campaign ideas</h2>${campaignSections}</section><section class="section"><h2>Implementation note</h2><p>Use the included visual concepts and captions as editable starting assets. Review all business claims and details before publishing. SocialBoost AI does not publish or schedule posts unless an authorized platform connection is available.</p><p>Created by SocialBoost AI for ${esc(title)}.</p></section></main><script>(()=>{const key="socialboost-export-progress-${esc(title).replace(/[^a-z0-9]/gi,"-")}";const boxes=[...document.querySelectorAll(".day-check")];const label=document.getElementById("progress-label");const fill=document.getElementById("progress-fill");let saved=[];try{saved=JSON.parse(localStorage.getItem(key)||"[]")}catch{}boxes.forEach(box=>{box.checked=Array.isArray(saved)&&saved.includes(Number(box.dataset.day));box.addEventListener("change",update)});function update(){const done=boxes.filter(box=>box.checked).length;const pct=boxes.length?Math.round(done/boxes.length*100):0;label.textContent=done+" of "+boxes.length+" days completed · "+pct+"%";fill.style.width=pct+"%";boxes.forEach(box=>{const status=box.parentElement.querySelector(".day-status");status.textContent=box.checked?"✓ Completed":"Mark complete"});try{localStorage.setItem(key,JSON.stringify(boxes.filter(box=>box.checked).map(box=>Number(box.dataset.day))))}catch{}}update()})();</script></body></html>`;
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
   {active==="social"&&<section className="sb-inner-panel" style={panel}><div className="sb-inner-heading"><div><h2>Social Accounts</h2><p>Connect the Facebook and Instagram accounts you use for your business.</p></div><span className="sb-online"><i/> Secure connection</span></div><div style={{border:"1px solid #e9e5f1",borderRadius:15,padding:22,background:"#fbfaff",maxWidth:760}}><div style={{display:"flex",alignItems:"center",gap:13,marginBottom:14}}><div style={{width:48,height:48,borderRadius:14,display:"grid",placeItems:"center",background:"#e9eaff",color:"#3158bd"}}><Link2 size={24}/></div><div><b style={{display:"block",fontSize:16,color:"#211b38"}}>Meta · Facebook & Instagram</b><small style={{color:"#777186"}}>Authorize business accounts through Meta</small></div></div><div style={{display:"flex",alignItems:"center",gap:9,margin:"16px 0",color:socialStatus==="connected"?"#16834d":"#665d78",fontSize:13,fontWeight:800}}><span style={{width:9,height:9,borderRadius:20,background:socialStatus==="connected"?"#22b56d":socialStatus==="error"?"#d97706":"#999"}}/>{socialStatus==="loading"?"Checking connection…":socialStatus==="connected"?"Meta authorization saved":socialStatus==="error"?"Connection status unavailable":"Not connected yet"}</div>{socialMessage&&<p role="status" style={{fontSize:12,color:"#5f5870",lineHeight:1.6}}>{socialMessage}</p>}<p style={{fontSize:12,lineHeight:1.7,color:"#615b70"}}>You’ll be redirected to Meta to review and approve the permissions. SocialBoost AI will only be able to use the assets and actions you authorize. Account discovery and publishing are separate steps; connecting here does not publish anything.</p><a href={"/api/social/meta/connect?session_id="+encodeURIComponent(sessionId)} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,marginTop:8,padding:"12px 17px",borderRadius:10,background:"#6528c8",color:"#fff",fontSize:13,fontWeight:800}}>{socialStatus==="connected"?"Reconnect Meta account":"Connect Facebook & Instagram"} <Link2 size={16}/></a>{socialStatus==="connected"&&<div style={{marginTop:22,borderTop:"1px solid #e9e5f1",paddingTop:18}}><b style={{fontSize:14,color:"#211b38"}}>Discovered business accounts</b>{accountsLoading&&<p style={{fontSize:12,color:"#777186"}}>Loading Facebook Pages and Instagram accounts…</p>}{accountsError&&<p role="alert" style={{fontSize:12,color:"#a33b35",lineHeight:1.6}}>{accountsError}</p>}{!accountsLoading&&!accountsError&&socialAccounts.length===0&&<p style={{fontSize:12,color:"#777186",lineHeight:1.6}}>Meta authorization is saved, but no Facebook Pages were returned. Make sure the Facebook profile has access to a Page and that the app was granted the required Page-list permissions.</p>}{socialAccounts.map(account=><div key={account.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",padding:"13px 0",borderTop:"1px solid #eeeaf4"}}><div><b style={{display:"block",fontSize:13,color:"#211b38"}}>{account.name}</b><small style={{color:"#777186"}}>Facebook Page · {account.id}</small>{account.instagram&&<small style={{display:"block",marginTop:5,color:"#6b35b5"}}>Instagram · @{account.instagram.username||account.instagram.id}</small>}</div><button type="button" onClick={()=>setSelectedPageId(account.id)} aria-pressed={selectedPageId===account.id} style={{border:selectedPageId===account.id?"1px solid #6b35c5":"1px solid #d8d2e5",background:selectedPageId===account.id?"#efe8ff":"#fff",color:selectedPageId===account.id?"#5725a5":"#514a62",borderRadius:9,padding:"8px 12px",fontSize:11,fontWeight:800,cursor:"pointer"}}>{selectedPageId===account.id?"Selected":"Select Page"}</button></div>)}</div>}{selectedPageId&&socialAccounts.some(account=>account.id===selectedPageId)&&<div style={{marginTop:18,padding:16,border:"1px solid #ded5f0",borderRadius:13,background:"#fff"}}><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}><span style={{width:8,height:8,borderRadius:20,background:"#22b56d"}}/><b style={{fontSize:13,color:"#211b38"}}>Selected test Page: {socialAccounts.find(account=>account.id===selectedPageId)?.name}</b></div><b style={{display:"block",fontSize:12,color:"#6b35b5",marginBottom:8}}>SAMPLE POST PREVIEW · NOT PUBLISHED</b><p style={{fontSize:13,lineHeight:1.7,color:"#514a62",whiteSpace:"pre-wrap",margin:0}}>Welcome to Vibrant Enterprise! We’re excited to connect with our community. Follow our Page for updates, news, and more.</p><div style={{marginTop:15,borderTop:"1px solid #eeeaf4",paddingTop:15}}>
 <label htmlFor="meta-test-post" style={{display:"block",fontSize:12,fontWeight:800,color:"#514a62",marginBottom:7}}>Edit your test post</label>
 <textarea id="meta-test-post" value={publishMessage} onChange={event=>{setPublishMessage(event.target.value);setPublishApproved(false);setPublishResult("");}} rows={4} maxLength={5000} style={{width:"100%",boxSizing:"border-box",resize:"vertical",border:"1px solid #d8d2e5",borderRadius:10,padding:12,fontSize:13,lineHeight:1.6,color:"#211b38",background:"#fff"}}/>
 <label style={{display:"flex",alignItems:"flex-start",gap:9,marginTop:12,fontSize:12,lineHeight:1.5,color:"#514a62"}}><input type="checkbox" checked={publishApproved} onChange={event=>setPublishApproved(event.target.checked)} style={{marginTop:3}}/>I approve publishing this exact message to the selected Facebook Page, {socialAccounts.find(account=>account.id===selectedPageId)?.name||"selected Page"}.</label>
 <button type="button" disabled={!publishApproved||!publishMessage.trim()||publishing} onClick={publishMetaPost} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",marginTop:13,padding:"12px 17px",border:0,borderRadius:10,background:publishApproved?"#6528c8":"#b8afc9",color:"#fff",fontSize:13,fontWeight:800,cursor:publishApproved?"pointer":"not-allowed"}}>{publishing?"Publishing…":"Approve & Publish Test Post"}</button>
 {publishError&&<p role="alert" style={{fontSize:12,color:"#a33b35",lineHeight:1.6,marginTop:10}}>{publishError}</p>}
 {publishResult&&<p role="status" style={{fontSize:12,color:"#16834d",lineHeight:1.6,marginTop:10}}>{publishResult}</p>}
 <p style={{fontSize:11,color:"#777186",margin:"12px 0 0"}}>Only the message above will be submitted. Publishing requires your checkbox approval and button click.</p>
 </div></div>}</div></section>}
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
   {active==="calendar"&&<section className="sb-inner-panel" style={panel}><div className="sb-inner-heading"><div><h2>30-Day Content Calendar</h2><p>Your posting plan, organized day by day.</p></div><button className="sb-primary-download" onClick={exportCalendar}><ArrowDownToLine size={17}/> Export calendar</button></div><div className="sb-calendar-progress"><div><b>{completedDays.length} of {calendar.length} days completed</b><span>{calendar.length?Math.round(completedDays.length/calendar.length*100):0}% complete</span></div><div className="sb-progress-track"><span style={{width:(calendar.length?completedDays.length/calendar.length*100:0)+"%"}}/></div></div><div className="sb-calendar-grid">{calendar.map((item,i)=>{const day=item.day??i+1;const done=completedDays.includes(day);return <article key={i} className={done?"sb-day-done":""}><label className="sb-day-check"><input type="checkbox" checked={done} onChange={()=>toggleCalendarDay(day)} aria-label={"Mark day "+day+" complete"}/><span>{done?"✓":"○"}</span></label><span>DAY {day}</span><b>{item.topic||"Content idea"}</b><small>{item.post_type||"Social post"} · Caption {item.caption_number??i+1}</small><strong className="sb-day-status">{done?"Completed":"Not completed"}</strong></article>})}</div></section>}
   {active==="campaigns"&&<section className="sb-inner-panel" style={panel}><div className="sb-inner-heading"><div><h2>Campaign Ideas</h2><p>Promotional ideas designed around your business.</p></div></div><div className="sb-campaign-grid">{campaigns.map((item,i)=><article key={i}><span>CAMPAIGN {String(i+1).padStart(2,"0")}</span><h3>{item.name}</h3><p><b>Objective</b><br/>{item.objective}</p><p><b>Execution</b><br/>{item.execution}</p></article>)}</div></section>}
   {active==="assistant"&&<section className="sb-inner-panel sb-chat-panel" style={panel}><div className="sb-inner-heading"><div><h2>AI Implementation Assistant</h2><p>Your content-aware assistant is ready to help.</p></div><span className="sb-online"><i/> Online</span></div><div className="sb-chat-messages">{messages.map((m,i)=><div key={i} className={"sb-chat-bubble "+m.role}>{m.text}</div>)}{asking&&<div className="sb-chat-bubble assistant">Preparing your response…</div>}</div><form onSubmit={askAssistant} className="sb-chat-form"><textarea value={request} onChange={e=>setRequest(e.target.value)} rows={3} maxLength={5000} placeholder="Ask for a caption revision, campaign plan, posting checklist, or implementation help…"/><div><small>Your assistant uses your package details as context.</small><button disabled={asking||!request.trim()}>{asking?"Working…":"Send request"}</button></div>{chatError&&<p role="alert">{chatError}</p>}</form></section>}
   {actionNotice&&<div role="status" className="sb-toast">{actionNotice}<button onClick={()=>setActionNotice("")} aria-label="Dismiss notification">×</button></div>}<footer className="sb-footer"><span>SocialBoost AI · Your content, your workspace</span><span>Publishing and scheduling require authorized platform connections.</span></footer>
  </div></div></main>;
}
