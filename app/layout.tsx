import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "Outgrow · see what breaks before your start-up grows",
  description: "Outgrow shows founders what breaks as a start-up grows from 5 to 25 people, and gives every person a clear role, goal and feedback rhythm.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const themeScript = `var d=document.documentElement;try{if(localStorage.getItem("outgrow-theme")!=="light")d.classList.add("dark");var a=JSON.parse(localStorage.getItem("outgrow-appearance")||"{}");if(a.theme&&a.theme!=="default")d.setAttribute("data-theme",a.theme);if(a.fs)d.style.setProperty("--fs",String(a.fs))}catch(e){d.classList.add("dark")}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans text-fg antialiased">{children}</body>
    </html>
  );
}
