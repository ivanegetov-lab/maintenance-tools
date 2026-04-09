import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maintenance Priority Score — Free Work Prioritization Tool",
  description:
    "Stop guessing what to fix first. Input your assets, get a ranked priority list based on risk scoring methodology used by world-class maintenance teams.",
  openGraph: {
    title: "Maintenance Priority Score — Free Work Prioritization Tool",
    description:
      "Input your assets, get a ranked priority list with risk scores. Built on FMEA/ISO 55001 methodology.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Maintenance Priority Score",
    description:
      "Free tool: ranked maintenance priority list based on real risk scoring methodology.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        {children}
      </body>
    </html>
  );
}
