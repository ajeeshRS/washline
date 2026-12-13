import type { Metadata, Viewport } from "next"
import { Fragment_Mono, Instrument_Serif, Inter } from "next/font/google"

import { MotionProvider } from "@/components/motion/focus-in"
import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { THEME_INIT_SCRIPT } from "@/components/theme"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
})

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["italic", "normal"],
  display: "swap",
})

const fragmentMono = Fragment_Mono({
  variable: "--font-fragment-mono",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Wash or Real? — fake volume detector for Solana pools",
    template: "%s · Wash or Real?",
  },
  description:
    "Instantly check whether a new Solana pool's volume is real or mostly wash-traded. Reality Score, wallet-level evidence and a clear verdict, powered by CoinGecko on-chain data.",
  openGraph: { siteName: "Wash or Real?", type: "website" },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#f7f7f7" },
  ],
  colorScheme: "dark light",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${fragmentMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets the theme class before first paint, so there is no flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-clip">
        <MotionProvider>
          <TooltipProvider delay={150}>
            <SiteHeader />
            <main className="flex flex-1 flex-col">{children}</main>
            <SiteFooter />
            <Toaster position="bottom-center" />
          </TooltipProvider>
        </MotionProvider>
      </body>
    </html>
  )
}
