/** Favicon + Apple touch: `app/icon.png` and `app/apple-icon.png` (from `public/profile.png`). Do not add `favicon.ico` — it overrides the custom PNG. Run `npm run sync:icons` after updating the photo. */

import "@/app/globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import { getLocale } from "next-intl/server";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body
        className="min-h-full bg-bg-base text-text-primary"
        suppressHydrationWarning
      >
        <Script id="theme-boot" strategy="beforeInteractive">
          {`(function(){try{var p=localStorage.getItem("theme");if(p!=="light"&&p!=="dark"&&p!=="system")p="system";var r=p;if(p==="system")r=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";document.documentElement.dataset.theme=r;document.documentElement.dataset.themePreference=p;}catch(e){}})();`}
        </Script>
        {children}
      </body>
    </html>
  );
}
