"use client";

import { PanelLeft } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ComponentPropsWithoutRef, HTMLAttributes, ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SidebarContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggleSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}

export function SidebarProvider({
  defaultOpen = true,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const toggleSidebar = useCallback(() => setOpen((current) => !current), []);
  const value = useMemo(() => ({ open, setOpen, toggleSidebar }), [open, toggleSidebar]);

  return (
    <SidebarContext.Provider value={value}>
      <div className={cn("sidebar-provider", className)} data-sidebar-state={open ? "expanded" : "collapsed"} {...props}>
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export function Sidebar({ className, ...props }: HTMLAttributes<HTMLElement>) {
  const { open } = useSidebar();

  return (
    <aside
      className={cn("sidebar", className)}
      data-state={open ? "expanded" : "collapsed"}
      data-slot="sidebar"
      {...props}
    />
  );
}

export function SidebarInset({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sidebar-inset", className)} data-slot="sidebar-inset" {...props} />;
}

export function SidebarTrigger({
  className,
  onClick,
  ...props
}: ComponentPropsWithoutRef<typeof Button>) {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      aria-label="Alternar menu lateral"
      className={cn("sidebar-trigger", className)}
      data-slot="sidebar-trigger"
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      size="icon"
      type="button"
      variant="ghost"
      {...props}
    >
      <PanelLeft size={18} />
    </Button>
  );
}

export function SidebarHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sidebar-header", className)} data-slot="sidebar-header" {...props} />;
}

export function SidebarContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sidebar-content", className)} data-slot="sidebar-content" {...props} />;
}

export function SidebarFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sidebar-footer", className)} data-slot="sidebar-footer" {...props} />;
}

export function SidebarSeparator({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sidebar-separator", className)} data-slot="sidebar-separator" {...props} />;
}

export function SidebarGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sidebar-group", className)} data-slot="sidebar-group" {...props} />;
}

export function SidebarGroupLabel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sidebar-group-label", className)} data-slot="sidebar-group-label" {...props} />;
}

export function SidebarGroupContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sidebar-group-content", className)} data-slot="sidebar-group-content" {...props} />;
}

export function SidebarMenu({ className, ...props }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn("sidebar-menu", className)} data-slot="sidebar-menu" {...props} />;
}

export function SidebarMenuItem({ className, ...props }: HTMLAttributes<HTMLLIElement>) {
  return <li className={cn("sidebar-menu-item", className)} data-slot="sidebar-menu-item" {...props} />;
}

type SidebarMenuButtonProps = ComponentPropsWithoutRef<"button"> & {
  asChild?: boolean;
  isActive?: boolean;
  tooltip?: ReactNode;
};

export function SidebarMenuButton({
  asChild,
  className,
  isActive,
  tooltip,
  ...props
}: SidebarMenuButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn("sidebar-menu-button", className)}
      data-active={isActive}
      data-slot="sidebar-menu-button"
      title={typeof tooltip === "string" ? tooltip : undefined}
      {...props}
    />
  );
}

export function SidebarBrand({
  className,
  initials,
  subtitle,
  title
}: {
  className?: string;
  initials: string;
  subtitle: string;
  title: string;
}) {
  return (
    <div className={cn("brand", className)}>
      <div className="brand-mark">{initials}</div>
      <div className="brand-copy">
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
    </div>
  );
}

export function SidebarRail({ className, ...props }: ComponentPropsWithoutRef<"button">) {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      aria-label="Alternar menu lateral"
      className={cn("sidebar-rail", className)}
      onClick={toggleSidebar}
      type="button"
      {...props}
    />
  );
}

export function SidebarNav({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <nav className={cn("sidebar-nav", className)} {...props} />;
}

type SidebarNavItemProps = ComponentPropsWithoutRef<"a"> & {
  asChild?: boolean;
  children: ReactNode;
};

export function SidebarNavItem({ asChild, className, ...props }: SidebarNavItemProps) {
  const Comp = asChild ? Slot : "a";

  return <Comp className={cn("sidebar-menu-button", className)} {...props} />;
}
