"use client";

import {
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardCheck,
  ArrowUpRight,
  FileText,
  HandHeart,
  TrendingUp,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const attendanceTrend = {
  labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  current: [318, 342, 336, 371, 389, 412],
  previous: [284, 301, 315, 327, 344, 356],
};

const membershipGrowth = {
  labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  values: [3, 5, 4, 7, 6, 8],
};

const branches = [
  { name: "Central Campus", members: 286, attendance: 218, visitors: 34, growth: "+8.4%" },
  { name: "Kawempe Branch", members: 164, attendance: 127, visitors: 21, growth: "+5.7%" },
  { name: "Entebbe Branch", members: 98, attendance: 76, visitors: 16, growth: "+4.2%" },
];

const reportLibrary = [
  { title: "Membership report", description: "Membership status, growth, branch distribution, and recent registrations.", icon: Users },
  { title: "Attendance report", description: "Service attendance, participation patterns, and branch comparisons.", icon: ClipboardCheck },
  { title: "Visitors report", description: "New and returning visitors, follow-up progress, and conversion overview.", icon: UserRoundPlus },
  { title: "Ministry activity report", description: "Ministry participation, volunteer involvement, and active teams.", icon: HandHeart },
];

const membershipRows = [
  { month: "December 2026", newMembers: 8, active: 540, inactive: 8, total: 548 },
  { month: "November 2026", newMembers: 6, active: 532, inactive: 8, total: 540 },
  { month: "October 2026", newMembers: 7, active: 526, inactive: 8, total: 534 },
  { month: "September 2026", newMembers: 4, active: 519, inactive: 8, total: 527 },
];

const serviceRows = [
  { date: "20 Dec 2026", service: "Sunday Main Service", branch: "Central Campus", attendance: 218, change: "+7.4%" },
  { date: "20 Dec 2026", service: "Sunday Service", branch: "Kawempe Branch", attendance: 127, change: "+4.1%" },
  { date: "20 Dec 2026", service: "Sunday Service", branch: "Entebbe Branch", attendance: 76, change: "+2.7%" },
  { date: "16 Dec 2026", service: "Midweek Fellowship", branch: "Central Campus", attendance: 92, change: "+5.2%" },
];

export function ReportsPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader
        title="Reports"
        description="Review church growth, attendance, visitors, and ministry participation across every branch."
        actions={(
          <Button disabled className="disabled:bg-primary disabled:text-primary-foreground disabled:opacity-100" title="Report downloads will be enabled with the functionality phase">
            <ArrowUpRight />Export report
          </Button>
        )}
      />

      <Card>
        <CardContent className="flex flex-col gap-4 py-5 xl:flex-row xl:items-end">
          <FilterField label="Reporting period">
            <Select defaultValue="six-months">
              <SelectTrigger className="w-full xl:w-56"><CalendarDays /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="this-month">This month</SelectItem>
                <SelectItem value="three-months">Last 3 months</SelectItem>
                <SelectItem value="six-months">Last 6 months</SelectItem>
                <SelectItem value="this-year">This year</SelectItem>
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label="Church branch">
            <Select defaultValue="all">
              <SelectTrigger className="w-full xl:w-56"><Building2 /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All branches</SelectItem>
                {branches.map((branch) => <SelectItem key={branch.name} value={branch.name}>{branch.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label="Report comparison">
            <Select defaultValue="previous">
              <SelectTrigger className="w-full xl:w-56"><ChartNoAxesCombined /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="previous">Previous period</SelectItem>
                <SelectItem value="last-year">Same period last year</SelectItem>
                <SelectItem value="none">No comparison</SelectItem>
              </SelectContent>
            </Select>
          </FilterField>
          <p className="text-xs text-muted-foreground xl:ml-auto xl:pb-2">Preview data · Jul–Dec 2026</p>
        </CardContent>
      </Card>

      <ResponsiveGrid>
        <StatCard title="Total members" value="548" detail="540 active membership records" change="+6.8% this period" icon={Users} />
        <StatCard title="Average attendance" value="421" detail="Across recorded services" change="+9.2% this period" icon={ClipboardCheck} />
        <StatCard title="New visitors" value="71" detail="First-time visitors recorded" change="+12 this period" icon={UserRoundPlus} />
        <StatCard title="Follow-ups completed" value="84%" detail="Visitor and pastoral follow-ups" change="+5.1% completion" icon={HandHeart} />
      </ResponsiveGrid>

      <Tabs defaultValue="overview" className="gap-6">
        <TabsList className="h-auto w-full justify-start overflow-x-auto p-1 sm:w-fit">
          <TabsTrigger value="overview" className="px-4 py-2"><ChartNoAxesCombined />Overview</TabsTrigger>
          <TabsTrigger value="membership" className="px-4 py-2"><Users />Membership</TabsTrigger>
          <TabsTrigger value="attendance" className="px-4 py-2"><ClipboardCheck />Attendance</TabsTrigger>
          <TabsTrigger value="library" className="px-4 py-2"><FileText />Report library</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-x-5 gap-y-10 lg:grid-cols-2">
            <AttendanceTrends data={attendanceTrend} />
            <MembershipGrowth data={membershipGrowth} />
          </div>
          <BranchPerformance />
        </TabsContent>

        <TabsContent value="membership">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Membership movement</CardTitle>
              <CardDescription>Monthly membership growth and current status totals.</CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="overflow-hidden rounded-xl border">
                <Table>
                  <TableHeader><TableRow><TableHead>Reporting month</TableHead><TableHead>New members</TableHead><TableHead>Active members</TableHead><TableHead>Inactive members</TableHead><TableHead>Total members</TableHead></TableRow></TableHeader>
                  <TableBody>{membershipRows.map((row) => <TableRow key={row.month}><TableCell className="font-semibold">{row.month}</TableCell><TableCell><Badge className="bg-cyan-500/15 text-cyan-500" variant="outline">+{row.newMembers}</Badge></TableCell><TableCell>{row.active}</TableCell><TableCell>{row.inactive}</TableCell><TableCell className="font-semibold">{row.total}</TableCell></TableRow>)}</TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Recent service attendance</CardTitle>
              <CardDescription>Attendance performance from the latest recorded church gatherings.</CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="overflow-hidden rounded-xl border">
                <Table>
                  <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Service</TableHead><TableHead>Branch</TableHead><TableHead>Attendance</TableHead><TableHead>Change</TableHead></TableRow></TableHeader>
                  <TableBody>{serviceRows.map((row) => <TableRow key={`${row.date}-${row.branch}`}><TableCell>{row.date}</TableCell><TableCell className="font-semibold">{row.service}</TableCell><TableCell><span className="flex items-center gap-2"><Building2 className="size-4 text-primary" />{row.branch}</span></TableCell><TableCell>{row.attendance}</TableCell><TableCell><span className="flex items-center gap-1 font-semibold text-emerald-500"><TrendingUp className="size-4" />{row.change}</span></TableCell></TableRow>)}</TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="library">
          <div className="grid gap-5 md:grid-cols-2">
            {reportLibrary.map((report) => {
              const Icon = report.icon;
              return (
                <Card key={report.title}>
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
                      <div><CardTitle>{report.title}</CardTitle><CardDescription className="mt-1 leading-5">{report.description}</CardDescription></div>
                    </div>
                  </CardHeader>
                  <CardContent><Button variant="outline" disabled className="w-full">Open report</Button></CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function FilterField({ label, children }) {
  return <label className="grid min-w-0 gap-2 text-sm font-medium"><span>{label}</span>{children}</label>;
}

function BranchPerformance() {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Branch performance</CardTitle>
        <CardDescription>High-level membership, attendance, and visitor activity by church location.</CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader><TableRow><TableHead>Church branch</TableHead><TableHead>Total members</TableHead><TableHead>Average attendance</TableHead><TableHead>New visitors</TableHead><TableHead>Membership growth</TableHead></TableRow></TableHeader>
            <TableBody>{branches.map((branch) => <TableRow key={branch.name}><TableCell><span className="flex items-center gap-3 font-semibold"><span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Building2 className="size-4" /></span>{branch.name}</span></TableCell><TableCell>{branch.members}</TableCell><TableCell>{branch.attendance}</TableCell><TableCell>{branch.visitors}</TableCell><TableCell><span className="flex items-center gap-1 font-semibold text-emerald-500"><TrendingUp className="size-4" />{branch.growth}</span></TableCell></TableRow>)}</TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
