"use client";

import {useState} from "react";
import {ArrowRight, CheckCircle2, LoaderCircle, Sparkles} from "lucide-react";

type GeneratedContent = {
  post_concepts: Array<{title: string; platform: string; hook: string; visual_direction: string}>;
  captions: string[];
  calendar: Array<{day: number; post_type: string; topic: string; caption_number: number}>;
  campaign_ideas: Array<{name: string; objective: string; execution: string}>;
};

const fields = [
  {name:"business_name",label:"Business name",required:true,placeholder:"Your business name"},
  {name:"contact_name",label:"Your name",required:false,placeholder:"Your name"},
  {name:"email",label:"Email address",required:true,placeholder:"you@example.com",type:"email"},
  {name:"industry",label:"Industry",required:false,placeholder:"e.g. Beauty, fitness, home services"},
  {name:"website",label:"Website",required:false,placeholder:"https://"},
  {name:"social_links",label:"Social media links",required:false,placeholder:"Instagram, Facebook, TikTok…"},
  {name:"target_audience",label:"Who are your ideal customers?",required:false,placeholder:"Describe your audience"},
  {name:"business_description",label:"Tell us about your business",required:true,placeholder:"What do you offer, and what makes your business different?",area:true},
  {name:"services",label:"Main products or services",required:false,placeholder:"List your main products or services",area:true},
  {name:"brand_voice",label:"Preferred brand voice",required:false,placeholder:"e.g. Friendly, professional, bold, playful"},
  {name:"content_goals",label:"What do you want social media to help with?",required:false,placeholder:"e.g. More inquiries, bookings, awareness"},
  {name:"special_offer",label:"Current offer or promotion (optional)",required:false,placeholder:"Any offer you'd like us to feature?"}
];

export default function IntakeForm(){
  const [values,setValues]=useState<Record<string,string>>({});
  const [status,setStatus]=useState<"idle"|"sending"|"success"|"error">("idle");
  const [message,setMessage]=useState("");
  const [generatedContent,setGeneratedContent]=useState<GeneratedContent|null>(null);
  const [packageId,setPackageId]=useState<string|null>(null);
  const [checkoutLoading,setCheckoutLoading]=useState(false);
  const [checkoutError,setCheckoutError]=useState("");

  function update(name:string,value:string){setValues(v=>({...v,[name]:value}));}

  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    setGeneratedContent(null);
    try{
      const response=await fetch("/api/intake",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(values)
      });
      const responseText=await response.text();
      let data: Record<string, unknown>;
      try{
        data=JSON.parse(responseText) as Record<string, unknown>;
      }catch{
        console.error("Intake API returned a non-JSON response",{
          status:response.status,
          body:responseText.slice(0,1000)
        });
        throw new Error(`The server returned an unexpected response (HTTP ${response.status}). Please try again. If this continues, send support the time of the attempt.`);
      }
      if(!response.ok) throw new Error(typeof data.error==="string"?data.error:"We couldn't prepare your package. Please try again.");
      if(!data.generated_content) throw new Error("Your request was saved, but the preview was not returned. Please contact support.");
      setGeneratedContent(data.generated_content as GeneratedContent);
      setPackageId(typeof data.package_id==="string"?data.package_id:null);
      setStatus("success");
      setMessage("Your AI-generated package preview is ready. Review the ideas below. No payment has been taken.");
      setValues({});
    }catch(error){
      setStatus("error");
      setMessage(error instanceof Error?error.message:"Something went wrong. Please try again.");
    }
  }

  return <div className="contactcard intake-card">
    <Sparkles/>
    <h3>Start your content package</h3>
    <p>Share a few details about your business. Your AI-generated preview is free; payment comes later, after you review your package.</p>
    {status==="success"&&generatedContent?
      <div role="status" className="intake-success">
        <CheckCircle2 size={25}/>
        <strong>Your AI package preview is ready!</strong>
        <span>{message}</span>
        <div className="package-preview">
          <h4>Your starter package</h4>
          <p>12 post concepts · 12 captions · 30-day calendar · 5 campaign ideas</p>
          <details open>
            <summary>12 social post concepts</summary>
            <ol>{generatedContent.post_concepts.map((post,index)=><li key={index}>
              <strong>{post.title}</strong>
              <p>{post.platform} · {post.hook}</p>
              <p>{post.visual_direction}</p>
            </li>)}</ol>
          </details>
          <details>
            <summary>12 tailored captions</summary>
            <ol>{generatedContent.captions.map((caption,index)=><li key={index}>{caption}</li>)}</ol>
          </details>
          <details>
            <summary>30-day content calendar</summary>
            <ol>{generatedContent.calendar.map((item,index)=><li key={index}>
              <strong>Day {item.day} — {item.post_type}</strong>: {item.topic} (Caption {item.caption_number})
            </li>)}</ol>
          </details>
          <details>
            <summary>5 promotional campaign ideas</summary>
            <ol>{generatedContent.campaign_ideas.map((campaign,index)=><li key={index}>
              <strong>{campaign.name}</strong>
              <p>{campaign.objective}</p>
              <p>{campaign.execution}</p>
            </li>)}</ol>
          </details>
          <p><strong>Preview only:</strong> No payment has been taken. Full package access and any downloadable graphic files will be enabled after the paid delivery workflow is connected.</p>
        </div>
        <button type="button" className="button light intake-submit" disabled={!packageId||checkoutLoading} onClick={async()=>{
          if(!packageId)return;
          setCheckoutLoading(true);setCheckoutError("");
          try{
            const response=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({package_id:packageId})});
            const data=await response.json() as {url?:string;error?:string};
            if(!response.ok||!data.url)throw new Error(data.error||"Unable to open secure checkout.");
            window.location.assign(data.url);
          }catch(error){setCheckoutError(error instanceof Error?error.message:"Unable to open checkout.");setCheckoutLoading(false);}
        }}>
          {checkoutLoading?"Opening secure checkout…":"Approve package and pay $250"}
        </button>
        {checkoutError&&<p className="intake-error" role="alert">{checkoutError}</p>}
        <button type="button" className="intake-secondary" onClick={()=>{setStatus("idle");setMessage("");setGeneratedContent(null);setPackageId(null);setCheckoutError("");}}>
          Submit another business
        </button>
      </div>
    :<form onSubmit={submit} className="intake-form">
      {fields.map(field=><label className="intake-field" key={field.name}>
        {field.label}{field.required&&<span aria-hidden="true"> *</span>}
        {field.area?
          <textarea required={field.required} value={values[field.name]||""} placeholder={field.placeholder} onChange={e=>update(field.name,e.target.value)} rows={3}/>
          :<input required={field.required} type={field.type||"text"} value={values[field.name]||""} placeholder={field.placeholder} onChange={e=>update(field.name,e.target.value)}/>}
      </label>)}
      <button className="button light intake-submit" type="submit" disabled={status==="sending"}>
        {status==="sending"?<><LoaderCircle size={16} className="intake-spin"/> Creating your AI package…</>:<>Submit business details <ArrowRight size={16}/></>}
      </button>
      {status==="error"&&<p className="intake-error" role="alert">{message}</p>}
      <small>Your business details are used to generate a tailored SocialBoost AI preview. Submitting this form does not charge you.</small>
    </form>}
  </div>;
}
