"use client";

import Link from "next/link";
import {
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronRight,
  Church,
  ClipboardCheck,
  HandHeart,
  MessageSquareText,
  ShieldCheck,
  UserPlus,
  UserRoundPlus,
  Users,
} from "lucide-react";
import { AttendanceTrends } from "@/features/dashboard/components/AttendanceTrends";
import { MembershipGrowth } from "@/features/dashboard/components/MembershipGrowth";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const attendanceTrend = {
  labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  current: [318, 342, 336, 371, 389, 421],
  previous: [284, 301, 315, 327, 344, 356],
};

const membershipGrowth = {
  labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  values: [3, 5, 4, 7, 6, 8],
};

const branchRows = [
  { name: "Central Campus", administrator: "Moses Kato", members: 222, attendance: 174, visitors: 28, status: "Active" },
  { name: "Kawempe Branch", administrator: "Peter Mugisha", members: 132, attendance: 102, visitors: 18, status: "Active" },
  { name: "Kira Branch", administrator: "Grace Atim", members: 108, attendance: 81, visitors: 14, status: "Active" },
  { name: "Mukono Branch", administrator: "Not assigned", members: 86, attendance: 64, visitors: 11, status: "Needs attention" },
];

const priorities = [
  { title: "12 follow-ups need attention", detail: "Five have passed their scheduled follow-up date.", icon: HandHeart, tone: "text-amber-500 bg-amber-500/10" },
  { title: "Mukono needs a branch administrator", detail: "Assign local oversight before enabling branch-level access.", icon: ShieldCheck, tone: "text-violet-500 bg-violet-500/10" },
  { title: "Sunday attendance is ready", detail: "All four branches submitted their latest service records.", icon: CheckCircle2, tone: "text-emerald-500 bg-emerald-500/10" },
];

const upcomingEvents = [
  { date: "24 Dec", title: "Christmas Eve Service", branch: "All branches", attendance: "Expected 620" },
  { date: "27 Dec", title: "End-of-year Thanksgiving", branch: "Central Campus", attendance: "Expected 280" },
  { date: "03 Jan", title: "New Year Sunday Service", branch: "All branches", attendance: "Expected 680" },
];

const quickActions = [
  { label: "Add member", href: "/members/new", icon: UserPlus },
  { label: "Register visitor", href: "/visitors/new", icon: UserRoundPlus },
  { label: "Record attendance", href: "/attendance", icon: ClipboardCheck },
  { label: "Schedule service", href: "/services", icon: CalendarDays },
  { label: "Create communication", href: "/communications", icon: MessageSquareText },
  { label: "View reports", href: "/reports", icon: ChartNoAxesCombined },
];

export function ChurchAdministratorDashboard() {
  return (
    <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader
        title="Church administration overview"
        description="Monitor people, branches, gatherings, and ministry operations across the church."
        actions={(
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="h-9 gap-2 px-3"><ShieldCheck />Church Administrator</Badge>
            <Select defaultValue="this-month">
              <SelectTrigger className="w-44"><CalendarDays /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="this-week">This week</SelectItem>
                <SelectItem value="this-month">This month</SelectItem>
                <SelectItem value="quarter">This quarter</SelectItem>
                <SelectItem value="this-year">This year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      />

      <ResponsiveGrid>
        <StatCard title="Total members" value="548" detail="540 active membership records" change="+8 this month" icon={Users} />
        <StatCard title="Latest attendance" value="421" detail="Across the latest Sunday services" change="+9.2% from last month" icon={ClipboardCheck} />
        <StatCard title="Church branches" value="4" detail="Church locations currently operating" change="1 needs an administrator" icon={Building2} />
        <StatCard title="Pending follow-ups" value="12" detail="Member and visitor care tasks" change="5 overdue" trend="down" icon={HandHeart} />
      </ResponsiveGrid>

      <div className="grid gap-x-5 gap-y-10 lg:grid-cols-2">
        <AttendanceTrends data={attendanceTrend} />
        <MembershipGrowth data={membershipGrowth} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-5">
        <BranchOverview />
        <OperationalPriorities />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-5">
        <UpcomingChurchEvents />
        <QuickActions />
      </div>
    </div>
  );
}

function BranchOverview() {
  return (
    <Card className="min-w-0 xl:col-span-3">
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><CardTitle>Branch overview</CardTitle><CardDescription className="mt-1">Church-wide performance and local leadership coverage.</CardDescription></div>
          <Button asChild variant="outline" size="sm"><Link href="/ministries">View branches<ChevronRight /></Link></Button>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader><TableRow><TableHead>Branch</TableHead><TableHead>Administrator</TableHead><TableHead>Members</TableHead><TableHead>Attendance</TableHead><TableHead>Visitors</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>{branchRows.map((branch) => <TableRow key={branch.name}><TableCell><span className="flex items-center gap-3 font-semibold"><span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Church className="size-4" /></span>{branch.name}</span></TableCell><TableCell className={branch.administrator === "Not assigned" ? "text-amber-500" : ""}>{branch.administrator}</TableCell><TableCell>{branch.members}</TableCell><TableCell>{branch.attendance}</TableCell><TableCell>{branch.visitors}</TableCell><TableCell><BranchStatus status={branch.status} /></TableCell></TableRow>)}</TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function OperationalPriorities() {
  return (
    <Card className="xl:col-span-2">
      <CardHeader><CardTitle>Operational priorities</CardTitle><CardDescription>Items requiring church administrator attention.</CardDescription></CardHeader>
      <CardContent className="space-y-3">
        {priorities.map((priority) => <div key={priority.title} className="flex gap-3 rounded-xl border p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"><span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${priority.tone}`}><priority.icon className="size-5" /></span><div><p className="font-semibold">{priority.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{priority.detail}</p></div></div>)}
      </CardContent>
    </Card>
  );
}

function UpcomingChurchEvents() {
  return (
    <Card className="xl:col-span-3">
      <CardHeader className="border-b"><CardTitle>Upcoming church events</CardTitle><CardDescription>Services and gatherings requiring church-wide oversight.</CardDescription></CardHeader>
      <CardContent className="space-y-3 pt-5">
        {upcomingEvents.map((event) => <div key={`${event.date}-${event.title}`} className="flex items-center gap-4 rounded-xl border p-4"><span className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-primary/10 px-2 py-2 text-primary"><span className="text-[10px] font-semibold uppercase">{event.date.split(" ")[1]}</span><span className="text-xl font-bold leading-none">{event.date.split(" ")[0]}</span></span><div className="min-w-0 flex-1"><p className="truncate font-semibold">{event.title}</p><p className="mt-1 text-xs text-muted-foreground">{event.branch} · {event.attendance}</p></div><Button asChild variant="ghost" size="icon-sm"><Link href="/services" aria-label={`View ${event.title}`}><ChevronRight /></Link></Button></div>)}
      </CardContent>
    </Card>
  );
}

function QuickActions() {
  return (
    <Card className="xl:col-span-2">
      <CardHeader><CardTitle>Quick actions</CardTitle><CardDescription>Common church administration tasks.</CardDescription></CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        {quickActions.map((action) => <Button key={action.label} asChild variant="outline" className="h-auto flex-col gap-3 whitespace-normal rounded-xl bg-muted/30 px-3 py-4 text-xs"><Link href={action.href}><span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><action.icon className="size-4" /></span>{action.label}</Link></Button>)}
      </CardContent>
    </Card>
  );
}

function BranchStatus({ status }) {
  const active = status === "Active";
  return <Badge variant="outline" className={active ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500" : "border-amber-500/30 bg-amber-500/10 text-amber-500"}><span className="size-1.5 rounded-full bg-current" />{status}</Badge>;
}
