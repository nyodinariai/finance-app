import Link from "next/link";
import {
  BarChart3,
  Building2,
  CreditCard,
  LayoutDashboard,
  Repeat,
  ReceiptText,
  Scale,
  Tags,
  WalletCards
} from "lucide-react";
import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator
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

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarBrand initials="F" title="FinanceApp" subtitle="Controle pessoal" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarSeparator />
        <SidebarGroup>
          <SidebarGroupLabel>Modulos</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild tooltip={item.label}>
                      <Link href={item.href}>
                        <Icon size={18} />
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
