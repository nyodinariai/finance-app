"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Building2,
  CreditCard,
  LayoutDashboard,
  ReceiptText,
  Repeat,
  Scale,
  Tags,
  WalletCards
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail
} from "@/components/ui/sidebar";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/contas", label: "Contas", icon: WalletCards },
  { href: "/cartoes", label: "Cartoes", icon: CreditCard },
  { href: "/categorias", label: "Categorias", icon: Tags },
  { href: "/fluxo", label: "Fluxo de caixa", icon: BarChart3 },
  { href: "/contas-a-pagar", label: "Contas a pagar", icon: ReceiptText },
  { href: "/contas-a-receber", label: "Contas a receber", icon: ReceiptText },
  { href: "/recorrentes", label: "Recorrentes", icon: Repeat },
  { href: "/parceladas", label: "Parceladas", icon: CreditCard },
  { href: "/extratos", label: "Extratos", icon: ReceiptText },
  { href: "/patrimonio", label: "Patrimonio", icon: Building2 },
  { href: "/dividas", label: "Dividas", icon: ReceiptText },
  { href: "/relatorios", label: "Relatorios", icon: Scale }
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="FinanceApp">
              <Link href="/">
                <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
                  F
                </span>
                <span className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">FinanceApp</span>
                  <span className="truncate text-xs text-muted-foreground">Controle pessoal</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Modulos</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive(pathname, item.href)} tooltip={item.label}>
                      <Link href={item.href}>
                        <Icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
