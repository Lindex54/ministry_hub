"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Church, CircleUserRound, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "./ThemeToggle";

const staffNotifications = [
  { title: "Six follow-ups are overdue", description: "Review assignments requiring attention." },
  { title: "Attendance record completed", description: "Sunday Main Service was recorded." },
];

export function Header({
  breadcrumbRoot = "Ministry Hub",
  churchName = "Kampala Community Church",
  notifications = staffNotifications,
  profileHref = "/profile",
  signOutHref = "/login",
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const currentPage = pathname.split("/").filter(Boolean).at(-1) ?? "Home";
  const title = currentPage
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <header className="sticky top-2 z-20 mx-3 mt-2 mb-3 flex h-20 shrink-0 items-center gap-3 rounded-xl bg-header px-4 shadow-(--header-shadow) sm:mx-5 sm:px-6 lg:mx-8">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-4" />
      <Breadcrumb className="flex-1">
        <BreadcrumbList>
          <BreadcrumbItem className="hidden sm:inline-flex">{breadcrumbRoot}</BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:block" />
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="hidden items-center gap-2 text-sm font-medium lg:flex">
        <Church className="size-4 text-primary" />
        {churchName}
      </div>
      <Separator orientation="vertical" className="hidden h-5 lg:block" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative" aria-label="Open notifications">
            <Bell />
            {notifications.length ? <Badge className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full p-0 text-[10px]">{notifications.length}</Badge> : null}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {notifications.length ? notifications.map((notification) => (
            <DropdownMenuItem key={notification.title} className="flex-col items-start gap-1 py-3">
              <span className="font-medium">{notification.title}</span>
              <span className="text-xs text-muted-foreground">{notification.description}</span>
            </DropdownMenuItem>
          )) : <DropdownMenuItem disabled>No new notifications</DropdownMenuItem>}
        </DropdownMenuContent>
      </DropdownMenu>
      <ThemeToggle />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2 px-2" aria-label="Open account menu">
            <CircleUserRound className="size-5" />
            <span className="hidden text-sm sm:inline">{user?.name ?? "Account"}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>{user?.role || "Account"}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {profileHref ? <DropdownMenuItem asChild><Link href={profileHref}><UserRound />Profile</Link></DropdownMenuItem> : null}
          {profileHref ? <DropdownMenuSeparator /> : null}
          <DropdownMenuItem onClick={() => { logout(); router.push(signOutHref); }}><LogOut />Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

