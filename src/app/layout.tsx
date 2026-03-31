import type { Metadata } from "next";
import "@/styles/globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { DataProvider } from "@/components/providers/DataProvider";

export const metadata: Metadata = {
  title: "PQC Readiness Workbench",
  description:
    "Bank-Scale Post-Quantum Cryptography Readiness Assessment Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background antialiased">
        <Sidebar />
        <div className="ml-64">
          <TopBar />
          <main className="p-6">
            <DataProvider>{children}</DataProvider>
          </main>
        </div>
      </body>
    </html>
  );
}
