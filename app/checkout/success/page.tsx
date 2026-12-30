export default function CheckoutSuccess() {
  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:"32px",background:"#f7f5ee",color:"#173d32",fontFamily:"Arial,sans-serif"}}>
      <section style={{maxWidth:560,textAlign:"center",background:"#fff",padding:"48px 32px",borderRadius:24,boxShadow:"0 12px 40px rgba(20,50,40,.08)"}}>
        <div style={{fontSize:40,marginBottom:16}}>✳</div>
        <p style={{letterSpacing:2,fontSize:12,fontWeight:700}}>SOCIALBOOST AI</p>
        <h1 style={{fontSize:36,lineHeight:1.1}}>Thank you for your order.</h1>
        <p style={{lineHeight:1.7,color:"#53645d"}}>Stripe has returned you to SocialBoost AI. We are confirming your payment securely. Your package will be unlocked automatically once Stripe confirms the payment.</p>
        <a href="/" style={{display:"inline-block",marginTop:18,padding:"14px 22px",borderRadius:999,background:"#173d32",color:"#fff",textDecoration:"none"}}>Back to SocialBoost AI</a>
      </section>
    </main>
  );
}
