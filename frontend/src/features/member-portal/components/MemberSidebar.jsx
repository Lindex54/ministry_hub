"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRing, CalendarCheck2, CalendarDays, ChevronRight, Church, CircleDollarSign,
  HandHeart, LayoutDashboard, LockKeyhole, Network, Settings, UserRound, UsersRound,
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Sidebar as ShadcnSidebar, SidebarContent, SidebarFooter, SidebarGroup,
  SidebarGroupContent, SidebarHeader, SidebarMenu, SidebarMenuBadge,
  SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton,
  SidebarMenuSubItem, SidebarRail,
} from "@/components/ui/sidebar";

const navigation = [
  { title: "Dashboard", href: "/member/dashboard", icon: LayoutDashboard },
  {
    title: "My Church Life",
    icon: Church,
    defaultOpen: true,
    items: [
      { title: "Attendance history", href: "/member/attendance", icon: CalendarCheck2 },
      { title: "My ministries", href: "/member/ministries", icon: Network },
      { title: "Events & services", href: "/member/events", icon: CalendarDays },
      { title: "Volunteer schedule", href: "/member/volunteer-schedule", icon: UsersRound },
    ],
  },
  {
    title: "Connect & Care",
    icon: HandHeart,
    items: [
      { title: "Announcements", href: "/member/announcements", icon: BellRing },
      { title: "Prayer & pastoral care", href: "/member/care", icon: HandHeart },
      { title: "Giving", href: "/member/giving", icon: CircleDollarSign },
    ],
  },
  {
    title: "My Account",
    icon: UserRound,
    items: [
      { title: "My profile", href: "/member/profile", icon: UserRound },
      { title: "Account & security", href: "/member/security", icon: LockKeyhole },
    ],
  },
];

export function MemberSidebar(props) {
  const pathname = usePathname();

  return (
    <ShadcnSidebar variant="sidebar" collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-sidebar-border py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Ministry Hub">
              <Link href="/member/dashboard">
                <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Church className="size-4" />
                </span>
                <span className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-semibold">Ministry Hub</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">Member portal</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((entry) => {
                if (entry.href) {
                  const isActive = pathname === entry.href;
                  return (
                    <SidebarMenuItem key={entry.title}>
                      <SidebarMenuButton asChild isActive={isActive} tooltip={entry.title} className="h-10 rounded-lg data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:shadow-md data-[active=true]:shadow-primary/20">
                        <Link href={entry.href}><entry.icon /><span>{entry.title}</span></Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                }

                return (
                  <Collapsible key={entry.title} defaultOpen={entry.defaultOpen || entry.items.some((item) => item.href === pathname)} className="group/collapsible">
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip={entry.title} className="h-10 rounded-lg">
                          <entry.icon /><span>{entry.title}</span>
                          <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {entry.items.map((item) => (
                            <SidebarMenuSubItem key={item.title}>
                              {item.href ? (
                                <SidebarMenuSubButton asChild isActive={pathname === item.href}>
                                  <Link href={item.href}><item.icon /><span>{item.title}</span></Link>
                                </SidebarMenuSubButton>
                              ) : (
                                <>
                                  <SidebarMenuSubButton aria-disabled="true" className="pr-12 opacity-65">
                                    <item.icon /><span>{item.title}</span>
                                  </SidebarMenuSubButton>
                                  <SidebarMenuBadge className="top-1 text-[9px] text-sidebar-foreground/60">Soon</SidebarMenuBadge>
                                </>
                              )}
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton disabled tooltip="Settings coming soon"><Settings /><span>Settings</span></SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </ShadcnSidebar>
  );
}
