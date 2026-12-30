import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SocialBoost AI — Content that moves your business", description: "A smarter social content studio for local businesses. Plan, create and deliver on-brand social media content with AI." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }