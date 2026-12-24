"use client";

import Link from "next/link";
import {
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  HandHeart,
  MapPin,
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
  current: [142, 151, 148, 163, 169, 174],
  previous: [131, 137, 140, 149, 155, 160],
};

const membershipGrowth = {
  labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  values: [2, 3, 2, 4, 3, 5],
};

const recentRegistrations = [
  { name: "Mercy Nambasa", type: "Member", date: "24 Dec 2026", registeredBy: "Ruth Nansubuga", status: "Complete" },
  { name: "Isaac Mugerwa", type: "Visitor", date: "23 Dec 2026", registeredBy: "Ruth Nansubuga", status: "Follow-up due" },
  { name: "Joan Akello", type: "Member", date: "22 Dec 2026", registeredBy: "Moses Kato", status: "Complete" },
  { name: "Samuel Kato", type: "Visitor", date: "21 Dec 2026", registeredBy: "Ruth Nansubuga", status: "Complete" },
];

const priorities = [
  { title: "7 follow-ups need attention", detail: "Two visitor follow-ups have passed their scheduled date.", icon: HandHeart, tone: "text-amber-500 bg-amber-500/10" },
  { title: "Sunday register is complete", detail: "The latest service attendance has been submitted successfully.", icon: CheckCircle2, tone: "text-emerald-500 bg-emerald-500/10" },
  { title: "3 member records need review", detail: "Contact or household details are incomplete.", icon: Clock3, tone: "text-violet-500 bg-violet-500/10" },
];

const upcomingEvents = [
  { date: "24 Dec", title: "Christmas Eve Service", place: "Main sanctuary", attendance: "Expected 240" },
  { date: "27 Dec", title: "End-of-year Thanksgiving", place: "Main sanctuary", attendance: "Expected 280" },
  { date: "03 Jan", title: "New Year Sunday Service", place: "Main sanctuary", attendance: "Expected 300" },
];

const quickActions = [
  { label: "Add member", href: "/members/new", icon: UserPlus },
  { label: "Register visitor", href: "/visitors/new", icon: UserRoundPlus },
  { label: "Record attendance", href: "/attendance", icon: ClipboardCheck },
  { label: "Schedule service", href: "/services", icon: CalendarDays },
  { label: "View follow-ups", href: "/follow-ups", icon: HandHeart },
  { label: "View branch reports", href: "/reports", icon: ChartNoAxesCombined },
];

export function BranchAdministratorDashboard() {
  return (
    <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader
        title="Central Campus overview"
        description="Monitor people, attendance, care, and daily operations for your assigned church branch."
        actions={(
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="h-9 gap-2 px-3"><ShieldCheck />Branch Administrator</Badge>
            <Badge variant="secondary" className="h-9 gap-2 px-3"><MapPin />Central Campus</Badge>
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
        <StatCard title="Branch members" value="222" detail="218 active membership records" change="+5 this month" icon={Users} />
        <StatCard title="Latest attendance" value="174" detail="Latest Sunday service attendance" change="+3.0% from last month" icon={ClipboardCheck} />
        <StatCard title="Recent visitors" value="28" detail="Visitors recorded this month" change="9 first-time visitors" icon={UserRoundPlus} />
        <StatCard title="Pending follow-ups" value="7" detail="Member and visitor care tasks" change="2 overdue" trend="down" icon={HandHeart} />
      </ResponsiveGrid>

      <div className="grid gap-x-5 gap-y-10 lg:grid-cols-2">
        <AttendanceTrends data={attendanceTrend} />
        <MembershipGrowth data={membershipGrowth} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-5">
        <RecentRegistrations />
        <BranchPriorities />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-5">
        <UpcomingBranchEvents />
        <QuickActions />
      </div>
    </div>
  );
}

function RecentRegistrations() {
  return (
    <Card className="min-w-0 xl:col-span-3">
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><CardTitle>Recent registrations</CardTitle><CardDescription className="mt-1">Members and visitors recently recorded at Central Campus.</CardDescription></div>
          <Button asChild variant="outline" size="sm"><Link href="/members">View people<ChevronRight /></Link></Button>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader><TableRow><TableHead>Person</TableHead><TableHead>Type</TableHead><TableHead>Date</TableHead><TableHead>Registered by</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {recentRegistrations.map((person) => (
                <TableRow key={`${person.name}-${person.date}`}>
                  <TableCell><span className="flex items-center gap-3 font-semibold"><span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Users className="size-4" /></span>{person.name}</span></TableCell>
                  <TableCell><Badge variant="secondary">{person.type}</Badge></TableCell>
                  <TableCell>{person.date}</TableCell>
                  <TableCell>{person.registeredBy}</TableCell>
                  <TableCell><RegistrationStatus status={person.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function BranchPriorities() {
  return (
    <Card className="xl:col-span-2">
      <CardHeader><CardTitle>Branch priorities</CardTitle><CardDescription>Items requiring branch administrator attention.</CardDescription></CardHeader>
      <CardContent className="space-y-3">
        {priorities.map((priority) => (
          <div key={priority.title} className="flex gap-3 rounded-xl border p-4 transition-colors hover:border-primary/40 hover:bg-primary/5">
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${priority.tone}`}><priority.icon className="size-5" /></span>
            <div><p className="font-semibold">{priority.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{priority.detail}</p></div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function UpcomingBranchEvents() {
  return (
    <Card className="xl:col-span-3">
      <CardHeader className="border-b"><CardTitle>Upcoming branch events</CardTitle><CardDescription>Services and gatherings scheduled for Central Campus.</CardDescription></CardHeader>
      <CardContent className="space-y-3 pt-5">
        {upcomingEvents.map((event) => (
          <div key={`${event.date}-${event.title}`} className="flex items-center gap-4 rounded-xl border p-4 transition-colors hover:border-primary/40 hover:bg-primary/5">
            <span className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-primary/10 px-2 py-2 text-primary"><span className="text-[10px] font-semibold uppercase">{event.date.split(" ")[1]}</span><span className="text-xl font-bold leading-none">{event.date.split(" ")[0]}</span></span>
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{event.title}</p><p className="mt-1 text-xs text-muted-foreground">{event.place} · {event.attendance}</p></div>
            <Button asChild variant="ghost" size="icon-sm"><Link href="/services" aria-label={`View ${event.title}`}><ChevronRight /></Link></Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function QuickActions() {
  return (
    <Card className="xl:col-span-2">
      <CardHeader><CardTitle>Quick actions</CardTitle><CardDescription>Common Central Campus administration tasks.</CardDescription></CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        {quickActions.map((action) => (
          <Button key={action.label} asChild variant="outline" className="h-auto flex-col gap-3 whitespace-normal rounded-xl bg-muted/30 px-3 py-4 text-xs">
            <Link href={action.href}><span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><action.icon className="size-4" /></span>{action.label}</Link>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}

function RegistrationStatus({ status }) {
  const complete = status === "Complete";
  return <Badge variant="outline" className={complete ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500" : "border-amber-500/30 bg-amber-500/10 text-amber-500"}><span className="size-1.5 rounded-full bg-current" />{status}</Badge>;
}
