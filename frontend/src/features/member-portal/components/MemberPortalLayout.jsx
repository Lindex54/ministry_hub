"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Church, CircleUserRound, LayoutDashboard, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/providers/AuthProvider";

export function MemberPortalLayout({ children }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-card/90 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/member/dashboard" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Church className="size-5" />
            </span>
            <span className="hidden sm:block">
              <span className="block font-semibold leading-tight">Ministry Hub</span>
              <span className="block text-xs text-muted-foreground">Member portal</span>
            </span>
          </Link>

          <nav className="ml-auto flex items-center gap-2 sm:ml-8">
            <Button asChild variant="secondary" size="sm">
              <Link href="/member/dashboard"><LayoutDashboard />Dashboard</Link>
            </Button>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-2">
                  <CircleUserRound className="size-5" />
                  <span className="hidden sm:inline">{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <span className="block">{user?.name}</span>
                  <span className="block text-xs font-normal text-muted-foreground">Church member</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { logout(); router.replace("/"); }}>
                  <LogOut />Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</main>
    </div>
  );
}
