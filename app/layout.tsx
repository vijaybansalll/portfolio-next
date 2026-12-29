import "@/app/globals.css";
import { Toaster } from "sonner";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import Footer from "@/components/footer";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import FloatingDockDemo from "@/components/floating-dock-demo";
import HomeHeroSection from "@/sections/HomeHeroSection";
import Aurora from "@/components/Aurora";
import { DynamicChatbot } from "@/components/dynamic-chatbot";
import { AgentationProvider } from "@/components/agentation-provider";

export const metadata: Metadata = {
  title: "Vijay Bansal",
  description: "Portfolio of Vijay Bansal",
};

const inter = Inter({ subsets: ["latin"] });

const lastoria = localFont({
  src: "../public/LastoriaBoldRegular.otf",
  variable: "--font-lastoria",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} ${lastoria.variable} bg-white antialiased dark:bg-black`}
      >
        <ThemeProvider attribute="class" defaultTheme="system">
          <TooltipProvider>
            <a
              href="#main-content"
              className="sr-only fixed top-3 left-3 z-[100] rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white focus:not-sr-only dark:bg-neutral-100 dark:text-neutral-900"
            >
              Skip to content
            </a>
            <div className="relative mx-auto h-full min-h-screen w-full">
              <div className="relative h-80 w-full md:h-70">
                <Aurora
                  colorStops={["#00ff87", "#00d4ff", "#7b2ff7"]}
                  amplitude={3.0}
                  blend={1}
                  height={0.5}
                  speed={1.65}
                  glow={3}
                  scale={0.35}
                  brightness={1}
                  layers={1}
                  direction="top"
                  opacity={1}
                  mouseInteraction
                  intro
                  lightMode={false}
                />
              </div>
              <div className="relative mx-auto h-full w-full max-w-4xl px-0 pt-0 md:px-8 md:pb-0">
                <HomeHeroSection />
                <main id="main-content" className="w-full">
                  {children}
                </main>
                <Footer />
              </div>
            </div>
            <Toaster position="top-center" />
            <DynamicChatbot />
            <FloatingDockDemo />
            <AgentationProvider />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
