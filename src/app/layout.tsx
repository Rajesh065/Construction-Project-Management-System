import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ApexBuild CPMS | Construction Project Management, BOQ & Field Operations",
  description:
    "Enterprise Construction Project Management, BOQ Estimating, Field Safety Logs, and Client Draw Portal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
