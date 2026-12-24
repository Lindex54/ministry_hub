"use client";

import Link from "next/link";
import { CalendarPlus, ChartNoAxesCombined, ClipboardPlus, HandHeart, UserPlus, UserRoundPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const actions = [
  { label: "Add Member", href: "/members/new", icon: UserPlus },
  { label: "Register Visitor", href: "/visitors/new", icon: UserRoundPlus },
  { label: "Record Attendance", href: "/attendance", icon: ClipboardPlus },
  { label: "Create Follow-up", href: "/follow-ups", icon: HandHeart },
  { label: "Schedule Event", href: "/services", icon: CalendarPlus },
  { label: "View Reports", href: "/reports", icon: ChartNoAxesCombined },
];

export function QuickActions() {
  return (
    <Card className="xl:col-span-3">
      <CardHeader><CardTitle>Quick Actions</CardTitle><CardDescription>Shortcuts to common administration tasks.</CardDescription></CardHeader>
      <CardContent className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {actions.map((action) => (
          <Button key={action.label} asChild variant="outline" className="h-auto flex-col gap-3 whitespace-normal rounded-xl bg-muted/30 px-2 py-5 text-xs hover:border-primary/40 hover:bg-primary/5">
            <Link href={action.href}><span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><action.icon className="size-5" /></span>{action.label}</Link>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
