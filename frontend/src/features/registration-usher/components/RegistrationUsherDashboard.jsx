"use client";

import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  Clock3,
  FilePenLine,
  MapPin,
  Search,
  UserPlus,
  UserRoundPlus,
  Users,
} from "lucide-react";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const recentRegistrations = [
  { name: "Mercy Nambasa", type: "Member", time: "10:42", contact: "0772 418 605", status: "Complete" },
  { name: "Isaac Mugerwa", type: "Visitor", time: "10:18", contact: "0704 521 884", status: "Needs review" },
  { name: "Joan Akello", type: "Member", time: "09:53", contact: "0751 309 274", status: "Complete" },
  { name: "Samuel Kato", type: "Visitor", time: "09:27", contact: "0782 644 190", status: "Complete" },
  { name: "Agnes Nakiwala", type: "Visitor", time: "08:56", contact: "Not provided", status: "Incomplete" },
];

const incompleteRecords = [
  { name: "Agnes Nakiwala", type: "Visitor", missing: "Phone number", age: "18 minutes ago", href: "/visitors" },
  { name: "Isaac Mugerwa", type: "Visitor", missing: "Visit details", age: "42 minutes ago", href: "/visitors" },
  { name: "David Ssenyonga", type: "Member", missing: "Emergency contact", age: "Yesterday", href: "/members" },
];

const dailyActivity = [
  { label: "Members registered", value: 4, target: 6, tone: "bg-primary" },
  { label: "Visitors registered", value: 7, target: 10, tone: "bg-cyan-500" },
  { label: "Records completed", value: 9, target: 11, tone: "bg-emerald-500" },
];

const quickActions = [
  { label: "Register member", detail: "Create a new membership record", href: "/members/new", icon: UserPlus },
  { label: "Register visitor", detail: "Record a first-time or returning visitor", href: "/visitors/new", icon: UserRoundPlus },
  { label: "Find a member", detail: "Search and update contact details", href: "/members", icon: Search },
  { label: "Find a visitor", detail: "Review an existing visitor record", href: "/visitors", icon: ClipboardList },
];

export function RegistrationUsherDashboard() {
  return (
    <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader
        title="Registration desk"
        description="Register members and visitors and keep their contact information complete for your assigned branch."
        actions={(
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="h-9 gap-2 px-3"><CircleUserRound />Registration Usher</Badge>
            <Badge variant="secondary" className="h-9 gap-2 px-3"><MapPin />Central Campus</Badge>
          </div>
        )}
      />

      <ResponsiveGrid>
        <StatCard title="Registered today" value="11" detail="Members and visitors combined" change="4 members · 7 visitors" icon={ClipboardList} />
        <StatCard title="Members this month" value="18" detail="New Central Campus member records" change="+5 from last month" icon={Users} />
        <StatCard title="Visitors this month" value="28" detail="First-time and returning visitors" change="9 first-time visitors" icon={UserRoundPlus} />
        <StatCard title="Incomplete records" value="3" detail="Registration details needing review" change="Complete before closing" trend="down" icon={AlertCircle} />
      </ResponsiveGrid>

      <QuickRegistrationActions />

      <div className="grid items-start gap-6 xl:grid-cols-5">
        <RecentRegistrations />
        <IncompleteRecords />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <DailyActivity />
        <RegistrationGuidance />
      </div>
    </div>
  );
}

function QuickRegistrationActions() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {quickActions.map((action) => (
        <Button key={action.label} asChild variant="outline" className="h-auto justify-start gap-4 rounded-xl bg-card px-4 py-5 text-left shadow-sm">
          <Link href={action.href}>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><action.icon className="size-5" /></span>
            <span className="min-w-0"><span className="block font-semibold text-foreground">{action.label}</span><span className="mt-1 block whitespace-normal text-xs font-normal leading-5 text-muted-foreground">{action.detail}</span></span>
          </Link>
        </Button>
      ))}
    </div>
  );
}

function RecentRegistrations() {
  return (
    <Card className="min-w-0 xl:col-span-3">
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><CardTitle>Today&apos;s registrations</CardTitle><CardDescription className="mt-1">People most recently recorded at the Central Campus registration desk.</CardDescription></div>
          <Badge variant="outline">24 Dec 2026</Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader><TableRow><TableHead>Person</TableHead><TableHead>Type</TableHead><TableHead>Time</TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {recentRegistrations.map((person) => (
                <TableRow key={`${person.name}-${person.time}`}>
                  <TableCell><span className="flex items-center gap-3 font-semibold"><span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><CircleUserRound className="size-4" /></span>{person.name}</span></TableCell>
                  <TableCell><Badge variant="secondary">{person.type}</Badge></TableCell>
                  <TableCell>{person.time}</TableCell>
                  <TableCell className={person.contact === "Not provided" ? "text-amber-500" : ""}>{person.contact}</TableCell>
                  <TableCell><RecordStatus status={person.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function IncompleteRecords() {
  return (
    <Card className="xl:col-span-2">
      <CardHeader><CardTitle>Records needing attention</CardTitle><CardDescription>Complete missing information before ending the registration session.</CardDescription></CardHeader>
      <CardContent className="space-y-3">
        {incompleteRecords.map((record) => (
          <div key={`${record.name}-${record.missing}`} className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary/40 hover:bg-primary/5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500"><FilePenLine className="size-5" /></span>
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{record.name}</p><p className="mt-1 text-xs text-muted-foreground">Missing: {record.missing} · {record.age}</p></div>
            <Button asChild variant="ghost" size="icon-sm"><Link href={record.href} aria-label={`Review ${record.name}`}><ChevronRight /></Link></Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function DailyActivity() {
  return (
    <Card>
      <CardHeader><CardTitle>Today&apos;s registration activity</CardTitle><CardDescription>Progress at the Central Campus registration desk.</CardDescription></CardHeader>
      <CardContent className="space-y-5">
        {dailyActivity.map((item) => {
          const percentage = Math.min(100, Math.round((item.value / item.target) * 100));
          return (
            <div key={item.label} className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-sm"><span className="font-medium">{item.label}</span><span className="text-muted-foreground">{item.value} of {item.target}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${item.tone}`} style={{ width: `${percentage}%` }} /></div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function RegistrationGuidance() {
  return (
    <Card>
      <CardHeader><CardTitle>Registration checklist</CardTitle><CardDescription>Information to confirm before saving a person&apos;s record.</CardDescription></CardHeader>
      <CardContent className="space-y-3">
        {["Confirm the person is not already registered.", "Verify the name and primary phone number.", "Select Central Campus as the assigned branch.", "Record permission for future communication."].map((item) => (
          <div key={item} className="flex items-start gap-3 rounded-xl border p-3"><span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500"><CheckCircle2 className="size-4" /></span><p className="text-sm leading-6">{item}</p></div>
        ))}
      </CardContent>
    </Card>
  );
}

function RecordStatus({ status }) {
  const styles = status === "Complete"
    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
    : status === "Incomplete"
      ? "border-red-500/30 bg-red-500/10 text-red-500"
      : "border-amber-500/30 bg-amber-500/10 text-amber-500";
  return <Badge variant="outline" className={styles}><span className="size-1.5 rounded-full bg-current" />{status}</Badge>;
}
