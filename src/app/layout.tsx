import type { Metadata } from "next";
import { AppSidebar } from "@/components/finance/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinanceApp",
  description: "Gestao de financas pessoais"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <SidebarProvider>
        <div className="app-shell">
          <AppSidebar />
          <SidebarInset>
            <div className="topbar">
              <SidebarTrigger />
            </div>
            {children}
          </SidebarInset>
        </div>
        </SidebarProvider>
      </body>
    </html>
  );
}
