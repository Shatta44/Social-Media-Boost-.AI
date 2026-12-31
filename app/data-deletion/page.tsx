import Link from "next/link";

export const metadata = {
  title: "Data Deletion Instructions | SocialBoost AI",
  description: "How to request deletion of personal data associated with SocialBoost AI.",
};

export default function DataDeletionPage() {
  return (
    <main style={{
      maxWidth: 900,
      margin: "28px auto",
      padding: "clamp(26px, 5vw, 56px)",
      color: "#eaf3ff",
      background: "linear-gradient(135deg, #07182b 0%, #0b2948 58%, #102f50 100%)",
      border: "1px solid rgba(90,177,255,.25)",
      borderRadius: 22,
      boxShadow: "0 20px 60px rgba(0,0,0,.28)",
      lineHeight: 1.75,
    }}>
      <Link href="/" style={{ color: "#67c2ff", textDecoration: "none" }}>← Back to SocialBoost AI</Link>
      <h1 style={{ color: "#f5f9ff", fontSize: "clamp(32px, 5vw, 46px)", lineHeight: 1.15, marginTop: 28 }}>
        Data Deletion Instructions
      </h1>
      <p style={{ color: "#b9cce0" }}><strong>Last updated:</strong> December 31, 2026</p>

      <p>
        You can request deletion of personal information associated with your SocialBoost AI account,
        including information received when you connect a Facebook or Instagram account.
      </p>

      <h2 style={{ color: "#f5f9ff", marginTop: 30 }}>How to request deletion</h2>
      <ol style={{ paddingLeft: 24 }}>
        <li>Send an email to <a style={{ color: "#67c2ff" }} href="mailto:jeremydavies019@gmail.com?subject=SocialBoost%20AI%20Data%20Deletion%20Request">jeremydavies019@gmail.com</a>.</li>
        <li>Use the subject line <strong>SocialBoost AI Data Deletion Request</strong>.</li>
        <li>Include the email address associated with your SocialBoost AI account and tell us whether your request concerns Facebook, Instagram, or both.</li>
        <li>We may contact you to verify that you control the account before processing the request.</li>
      </ol>

      <h2 style={{ color: "#f5f9ff", marginTop: 30 }}>What happens next</h2>
      <p>
        We will review your request and delete or de-identify personal information that we are able
        to delete, subject to applicable legal, security, accounting, and dispute-resolution
        requirements. We will reply to the email address you used to submit the request.
      </p>

      <h2 style={{ color: "#f5f9ff", marginTop: 30 }}>Disconnect Facebook or Instagram</h2>
      <p>
        You can also remove SocialBoost AI’s access from the connected app or business integrations
        settings in your Facebook or Instagram account. Disconnecting an account stops future
        access through that connection, but it does not by itself submit a request to delete
        information already held by SocialBoost AI. To request deletion of that information,
        follow the email steps above.
      </p>

      <p style={{ marginTop: 36, color: "#b9cce0" }}>
        For questions about this process, contact <a style={{ color: "#67c2ff" }} href="mailto:jeremydavies019@gmail.com">jeremydavies019@gmail.com</a>.
      </p>
    </main>
  );
}
