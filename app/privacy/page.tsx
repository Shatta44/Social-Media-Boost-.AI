import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | SocialBoost AI",
  description: "How SocialBoost AI collects, uses, and protects information.",
};

export default function PrivacyPage() {
  return (
    <main className="privacy-policy" style={{ maxWidth: 1120, margin: "28px auto", padding: "clamp(28px, 5vw, 64px)", color: "#eaf3ff", lineHeight: 1.7, backgroundColor: "#061426", backgroundImage: "linear-gradient(90deg, rgba(4,15,29,.97) 0%, rgba(4,15,29,.91) 48%, rgba(4,15,29,.62) 100%), url('/privacy-shield.jpg')", backgroundPosition: "center, right top", backgroundSize: "cover, min(76%, 850px) auto", backgroundRepeat: "no-repeat", border: "1px solid rgba(90,177,255,.28)", borderRadius: 24, boxShadow: "0 24px 70px rgba(0,0,0,.35)", overflow: "hidden" }}>
      <style>{`
        .privacy-policy h1,.privacy-policy h2 { color:#f4f8ff!important; font-family:Manrope,Arial,sans-serif!important; letter-spacing:-.8px!important; }
        .privacy-policy h1 { font-size:clamp(34px,5vw,52px)!important; line-height:1.12!important; }
        .privacy-policy h2 { font-size:clamp(21px,2.5vw,26px)!important; line-height:1.3!important; border-bottom:1px solid rgba(87,176,255,.2); padding-bottom:9px; margin-top:34px!important; }
        .privacy-policy p,.privacy-policy li { color:#d5e2f1!important; font-family:'DM Sans',Arial,sans-serif!important; font-size:15px!important; line-height:1.8!important; }
        .privacy-policy strong { color:#f5f9ff!important; }
        .privacy-policy a { color:#56bdff!important; }
        @media(max-width:600px) { .privacy-policy { margin:10px!important; padding:25px 18px!important; border-radius:17px!important; background-image:linear-gradient(90deg,rgba(4,15,29,.96),rgba(4,15,29,.88)),url('/privacy-shield.jpg')!important; background-size:cover,auto 55%!important; background-position:center,right top!important; } .privacy-policy h1 {font-size:34px!important;} .privacy-policy h2 {font-size:21px!important;} .privacy-policy p,.privacy-policy li {font-size:14px!important;} }
      `}</style>
      <Link href="/" style={{ color: "#56bdff", textDecoration: "none" }}>← Back to SocialBoost AI</Link>
      <h1 style={{ fontSize: 38, lineHeight: 1.2, marginTop: 28 }}>Privacy Policy</h1>
      <p><strong>Last updated:</strong> December 31, 2026</p>
      <p>SocialBoost AI (“we,” “our,” or “us”) respects your privacy. This policy explains what information may be processed when you use SocialBoost AI and how it is used.</p>

      <h2>1. Information we collect</h2>
      <p>Depending on the features you use, we may process information you provide, including your name, email address, business name, business details, brand preferences, and content or images you submit. If you connect a social account, we may receive account and Page identifiers, profile information, and permissions-approved information needed to provide the connection and publishing features.</p>
      <p>If you make a purchase, payment details are handled by our payment processor. We do not intend to store full payment card numbers on SocialBoost AI servers.</p>

      <h2>2. How we use information</h2>
      <ul>
        <li>To provide, maintain, and improve SocialBoost AI.</li>
        <li>To generate, organize, preview, and deliver social media content you request.</li>
        <li>To connect social accounts and publish content only when you authorize the relevant action.</li>
        <li>To process payments, provide support, and communicate important service information.</li>
        <li>To protect the service, prevent misuse, and meet legal obligations.</li>
      </ul>

      <h2>3. Social media integrations</h2>
      <p>When you choose to connect Facebook or Instagram, the platform may share information with us according to the permissions you approve. We use that information only to provide the features you request, such as identifying eligible Pages or accounts and publishing approved content. You can disconnect an account through available account settings. You can also revoke SocialBoost AI’s access from the connected platform’s settings.</p>
      <p>SocialBoost AI is not owned by or affiliated with Meta Platforms, Inc. Facebook and Instagram are trademarks of their respective owners.</p>

      <h2>4. Sharing and service providers</h2>
      <p>We do not sell your personal information. We may use service providers that help operate the product, such as hosting, database, AI, and payment-processing providers. They may process information only as needed to provide their services to us and subject to applicable safeguards. We may also disclose information when required by law or to protect users and the service.</p>

      <h2>5. Storage and security</h2>
      <p>We use reasonable technical and organizational safeguards designed to protect information. No internet service can guarantee absolute security. We retain information for as long as needed to provide the service, meet legal requirements, resolve disputes, and enforce agreements.</p>

      <h2>6. Your choices and rights</h2>
      <p>You may update information you provide, disconnect social accounts, or request deletion of your information. Depending on where you live, you may have additional rights to access, correct, or delete personal information, or to object to or restrict certain processing.</p>

      <h2>7. Children</h2>
      <p>SocialBoost AI is intended for business users and is not directed to children under 13. We do not knowingly collect personal information from children under 13.</p>

      <h2>8. Changes to this policy</h2>
      <p>We may update this policy as the service changes. We will update the date at the top when changes are made.</p>

      <h2>9. Contact us</h2>
      <p>For privacy questions or requests, contact us at <a href="mailto:shattadavies19@gmail.com">shattadavies19@gmail.com</a>.</p>
      <p style={{ marginTop: 40, color: "#a9bbd0", fontSize: 14 }}>This policy should be reviewed and updated to reflect the service’s actual data practices before public launch.</p>
    </main>
  );
}
