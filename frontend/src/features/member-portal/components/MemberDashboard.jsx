"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays, CheckCircle2, Church, Clock3, MapPin, Network,
  ShieldCheck, Sparkles, UserRoundCheck,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

const dateFormatter = new Intl.DateTimeFormat("en-UG", { day: "numeric", month: "short", year: "numeric" });

function formatDate(value) {
  if (!value) return "Date to be confirmed";
  return dateFormatter.format(new Date(`${String(value).slice(0, 10)}T12:00:00`));
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function MemberDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api("/member-dashboard")
      .then((data) => { if (!cancelled) setDashboard(data); })
      .catch((requestError) => { if (!cancelled) setError(requestError); });
    return () => { cancelled = true; };
  }, []);

  if (error) {
    return (
      <Alert variant="destructive" className="mx-auto max-w-2xl">
        <AlertTitle>Could not load your member dashboard</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    );
  }

  if (!dashboard) return <MemberDashboardSkeleton />;

  const { member, summary, ministries, upcomingEvents, recentAttendance } = dashboard;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-sidebar px-6 py-8 text-sidebar-foreground shadow-xl sm:px-8 lg:px-10 lg:py-10">
        <div aria-hidden className="absolute -top-24 right-0 size-72 rounded-full bg-sidebar-primary/20 blur-3xl" />
        <div aria-hidden className="absolute -bottom-28 left-1/3 size-64 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <Badge className="border-white/10 bg-white/10 text-white hover:bg-white/10">
              <Sparkles />Your member space
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{greeting()}, {member.firstName}.</h1>
            <p className="max-w-xl text-sm leading-6 text-sidebar-foreground/70 sm:text-base">
              Welcome to your Ministry Hub. Stay connected with your church branch, ministries, attendance, and upcoming events.
            </p>
          </div>
          <div className="grid min-w-64 gap-2 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-sidebar-foreground/60">Membership number</span>
              <span className="font-semibold">{member.membershipNumber}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-sidebar-foreground/60">Home branch</span>
              <span className="font-semibold">{member.branch || "Not assigned"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={UserRoundCheck} label="Membership" value={member.status} detail={member.dateJoined ? `Member since ${formatDate(member.dateJoined)}` : "Active church record"} tone="primary" />
        <SummaryCard icon={Network} label="My ministries" value={String(summary.ministryCount)} detail={summary.ministryCount === 1 ? "Ministry assignment" : "Ministry assignments"} tone="accent" />
        <SummaryCard icon={CalendarDays} label="Upcoming events" value={String(summary.upcomingEventCount)} detail="For your branch and church" tone="violet" />
        <SummaryCard icon={CheckCircle2} label="Attendance" value={summary.attendanceRate === null ? "—" : `${summary.attendanceRate}%`} detail={summary.attendanceRecorded ? "Last 90 days" : "No attendance recorded yet"} tone="success" />
      </section>

      <section className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><CalendarDays className="size-5 text-primary" />Upcoming events</CardTitle>
            <CardDescription>Church-wide and {member.branch || "branch"} events available to you.</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingEvents.length ? (
              <div className="divide-y">
                {upcomingEvents.map((event) => (
                  <article key={event.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                    <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <span className="text-[10px] font-semibold uppercase">{new Date(`${event.date}T12:00:00`).toLocaleDateString("en-UG", { month: "short" })}</span>
                      <span className="text-lg font-bold leading-none">{new Date(`${event.date}T12:00:00`).getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold">{event.name}</h2>
                        {event.invited ? <Badge variant="secondary">Invited</Badge> : null}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {event.time ? <span className="flex items-center gap-1"><Clock3 className="size-3" />{event.time}</span> : null}
                        <span className="flex items-center gap-1"><MapPin className="size-3" />{event.location || event.branch}</span>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">{formatDate(event.date)}</span>
                  </article>
                ))}
              </div>
            ) : <EmptyMessage icon={CalendarDays} text="There are no upcoming events for your branch yet." />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Network className="size-5 text-accent" />My ministries</CardTitle>
            <CardDescription>Your current ministry connections.</CardDescription>
          </CardHeader>
          <CardContent>
            {ministries.length ? (
              <div className="space-y-3">
                {ministries.map((ministry) => (
                  <div key={ministry} className="flex items-center gap-3 rounded-xl border bg-muted/30 p-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-accent/10 text-accent"><Church className="size-4" /></span>
                    <span className="font-medium">{ministry}</span>
                  </div>
                ))}
              </div>
            ) : <EmptyMessage icon={Network} text="You are not assigned to a ministry yet." />}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ShieldCheck className="size-5 text-success" />Recent attendance</CardTitle>
          <CardDescription>Only attendance records connected to your own membership are shown here.</CardDescription>
        </CardHeader>
        <CardContent>
          {recentAttendance.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-xl text-left text-sm">
                <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><th className="pb-3 font-medium">Service</th><th className="pb-3 font-medium">Branch</th><th className="pb-3 font-medium">Date</th><th className="pb-3 text-right font-medium">Status</th></tr>
                </thead>
                <tbody className="divide-y">
                  {recentAttendance.map((record) => (
                    <tr key={`${record.date}-${record.service}`}>
                      <td className="py-4 font-medium">{record.service}</td>
                      <td className="py-4 text-muted-foreground">{record.branch}</td>
                      <td className="py-4 text-muted-foreground">{formatDate(record.date)}</td>
                      <td className="py-4 text-right"><Badge variant={record.status === "Present" ? "default" : "outline"}>{record.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyMessage icon={CheckCircle2} text="No attendance has been recorded for your account yet." />}
        </CardContent>
      </Card>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, detail, tone }) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/10 text-accent",
    violet: "bg-violet-500/10 text-violet-500",
    success: "bg-success/10 text-success",
  };
  return (
    <Card className="gap-4">
      <CardContent className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}><Icon className="size-5" /></span>
      </CardContent>
    </Card>
  );
}

function EmptyMessage({ icon: Icon, text }) {
  return (
    <div className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-6 text-center text-sm text-muted-foreground">
      <Icon className="size-6" />
      <p>{text}</p>
    </div>
  );
}

function MemberDashboardSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading member dashboard">
      <Skeleton className="h-64 rounded-3xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-36 rounded-xl" />)}</div>
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]"><Skeleton className="h-80 rounded-xl" /><Skeleton className="h-80 rounded-xl" /></div>
    </div>
  );
}
