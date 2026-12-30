"use client";

import {useState} from "react";
import {ArrowRight, CheckCircle2, LoaderCircle, Sparkles} from "lucide-react";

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
  function update(name:string,value:string){setValues(v=>({...v,[name]:value}));}
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setStatus("sending");setMessage("");
    try{
      const response=await fetch("/api/intake",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(values)});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"We couldn't save your request. Please try again.");
      setStatus("success");setMessage("Your business details have been received. We'll prepare the next step for your package preview. No payment has been taken.");
      setValues({});
    }catch(error){setStatus("error");setMessage(error instanceof Error?error.message:"Something went wrong. Please try again.");}
  }
  return <div className="contactcard intake-card"><Sparkles/><h3>Start your content package</h3><p>Share a few details about your business. This request is free; payment comes later, after you review your package.</p>
    {status==="success"?<div role="status" className="intake-success"><CheckCircle2 size={25}/><strong>Request received!</strong><span>{message}</span><button type="button" className="intake-secondary" onClick={()=>{setStatus("idle");setMessage("");}}>Submit another business</button></div>:<form onSubmit={submit} className="intake-form">
      {fields.map(field=><label className="intake-field" key={field.name}>{field.label}{field.required&&<span aria-hidden="true"> *</span>}{field.area?<textarea required={field.required} value={values[field.name]||""} placeholder={field.placeholder} onChange={e=>update(field.name,e.target.value)} rows={3}/>:<input required={field.required} type={field.type||"text"} value={values[field.name]||""} placeholder={field.placeholder} onChange={e=>update(field.name,e.target.value)}/>}</label>)}
      <button className="button light intake-submit" type="submit" disabled={status==="sending"}>{status==="sending"?<><LoaderCircle size={16} className="intake-spin"/> Sending…</>:<>Submit business details <ArrowRight size={16}/></>}</button>
      {status==="error"&&<p className="intake-error" role="alert">{message}</p>}
      <small>Your details are used to prepare your SocialBoost AI package. Submitting this form does not charge you.</small>
    </form>}
  </div>;
}