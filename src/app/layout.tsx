import type { Metadata } from "next";
import localFont from "next/font/local";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { toastIcons } from "@/components/molecules/ToastIcons";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

// Self-hosted (OFL, from Fontsource) instead of next/font/google: Turbopack's
// Google font loader intermittently fails the build when Google returns
// `/l/font?kit=…&skey=…` URLs (vercel/next.js#99114). The variable font
// covers every weight the dashboard uses.
const interTight = localFont({
  src: "./fonts/InterTight-Variable.woff2",
  variable: "--font-sans",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CRIFS Admin — Investment Platform",
    template: "%s | CRIFS Admin",
  },
  description:
    "Administrative dashboard for the CRIFS Investment Platform — manage companies, investors, funding requests, and governance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${interTight.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <QueryProvider>
          <TooltipProvider delay={200}>
            {children}
            <Toaster
              position="top-center"
              icons={toastIcons}
              toastOptions={{
                duration: 4000,
                // Sleek dark pill: white text, coloured round icon, green action.
                style: {
                  fontFamily: "var(--font-sans)",
                  background: "#111827",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: 14,
                  padding: "12px 16px 12px 14px",
                  gap: 12,
                  boxShadow: "0 10px 30px -8px rgba(11, 18, 32, 0.45)",
                  fontSize: 14,
                },
                classNames: {
                  title: "!font-medium !text-white",
                  description: "!text-white/70",
                  actionButton:
                    "!bg-transparent !text-lime-400 !font-semibold !px-0 hover:!text-lime-300",
                  cancelButton: "!bg-white/10 !text-white",
                },
              }}
            />
          </TooltipProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
