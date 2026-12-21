"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Church, MapPin, Network, ShieldCheck, UsersRound } from "lucide-react";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

function formatDate(value) {
  if (!value) return "Not provided";
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "long" }).format(new Date(`${String(value).slice(0, 10)}T12:00:00`));
}

function Detail({ icon: Icon, label, value }) {
  return <div className="flex gap-3 py-2"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Icon className="size-4" /></span><div className="min-w-0"><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="break-words text-sm font-medium">{value || "Not provided"}</p></div></div>;
}

export function MemberMinistries() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api("/member-ministries")
      .then((result) => { if (!cancelled) setData(result); })
      .catch((requestError) => { if (!cancelled) setError(requestError); });
    return () => { cancelled = true; };
  }, []);

  if (error) return <Alert variant="destructive" className="mx-auto max-w-3xl"><AlertTitle>Could not load your ministries</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  if (!data) return <MemberMinistriesSkeleton />;

  return (
    <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader title="My ministries" description="View your ministry assignments, leadership, teams, and operating branches." />

      <ResponsiveGrid>
        <StatCard title="My ministries" value={String(data.summary.total)} detail="Current ministry assignments" icon={Network} />
        <StatCard title="Active ministries" value={String(data.summary.active)} detail="Currently active" icon={Church} />
        <StatCard title="Leadership roles" value={String(data.summary.leadershipRoles)} detail="Leader or assistant leader" icon={ShieldCheck} />
        <StatCard title="Operating branches" value={String(data.summary.operatingBranches)} detail="Across your assigned ministries" icon={MapPin} />
      </ResponsiveGrid>

      {data.ministries.length ? (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {data.ministries.map((ministry) => (
            <Card key={ministry.id} className="overflow-hidden pt-0">
              <div className="h-1 bg-primary" />
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1"><CardTitle>{ministry.name}</CardTitle><CardDescription>{ministry.description || "No description provided."}</CardDescription></div>
                  <div className="flex flex-wrap gap-2"><Badge variant={ministry.status === "Active" ? "default" : "secondary"}>{ministry.status}</Badge><Badge variant="outline">{ministry.role}</Badge></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-x-5 sm:grid-cols-2">
                  <Detail icon={ShieldCheck} label="Ministry leader" value={ministry.leader} />
                  <Detail icon={UsersRound} label="Assistant leader" value={ministry.assistantLeader} />
                  <Detail icon={UsersRound} label="Team size" value={`${ministry.memberCount} member${ministry.memberCount === 1 ? "" : "s"}`} />
                  <Detail icon={CalendarDays} label="Date established" value={formatDate(ministry.dateEstablished)} />
                </div>
                <div className="border-t pt-4">
                  <p className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground"><MapPin className="size-4" />Operating branches</p>
                  <div className="flex flex-wrap gap-2">{ministry.branches.length ? ministry.branches.map((branch) => <Badge key={branch} variant="secondary">{branch}</Badge>) : <span className="text-sm">No branches assigned</span>}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="flex min-h-60 flex-col items-center justify-center gap-3 text-center"><Network className="size-9 text-muted-foreground" /><div><p className="font-semibold">No ministry assignments yet</p><p className="mt-1 text-sm text-muted-foreground">Your assigned ministries will appear here when church administration adds you.</p></div></CardContent></Card>
      )}
    </div>
  );
}

function MemberMinistriesSkeleton() {
  return <div className="space-y-8"><Skeleton className="h-16 w-full max-w-xl" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-36 rounded-xl" />)}</div><div className="grid gap-6 xl:grid-cols-2"><Skeleton className="h-80 rounded-xl" /><Skeleton className="h-80 rounded-xl" /></div></div>;
}
