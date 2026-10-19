import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import ThemeToggle from "./theme-toggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Currency Converter",
  description: "Convert between currencies",
};

// Runs before the page is drawn: if the visitor chose light mode last time,
// switch to it straight away, so the dark theme never flashes first.
// try/catch: localStorage can be blocked (e.g. some private browsing modes)
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Dark is the default. The script below may change it to light, so
      // suppressHydrationWarning tells React that's expected
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-border bg-background/60 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="flex items-center gap-2.5 font-semibold">
              {/* Logo: a small glowing green square with the swap arrows */}
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-on-accent shadow-[0_0_20px_var(--glow)]"
              >
                ⇄
              </span>
              Currency Converter
            </Link>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-2 text-xs text-muted">
                {/* Pulsing dot, like a "live" indicator */}
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                Live rates
              </span>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {children}

        <footer className="border-t border-border">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted sm:flex-row">
            <p>Built with Next.js and Tailwind CSS</p>
            <p>Rates are for information only, not financial advice</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
