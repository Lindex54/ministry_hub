"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck2, CheckCircle2, ClipboardList, Percent, Search, XCircle } from "lucide-react";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

function formatDate(value) {
  if (!value) return "Not recorded";
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "medium" }).format(new Date(`${String(value).slice(0, 10)}T12:00:00`));
}

export function MemberAttendance() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    api("/member-attendance")
      .then((result) => { if (!cancelled) setData(result); })
      .catch((requestError) => { if (!cancelled) setError(requestError); });
    return () => { cancelled = true; };
  }, []);

  const filteredRecords = useMemo(() => {
    if (!data) return [];
    const query = search.trim().toLowerCase();
    return data.records.filter((record) => {
      const matchesStatus = status === "all" || record.status === status;
      const matchesSearch = !query || [record.service, record.branch, record.category, formatDate(record.date)]
        .some((value) => String(value || "").toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [data, search, status]);

  if (error) return <Alert variant="destructive" className="mx-auto max-w-3xl"><AlertTitle>Could not load attendance</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  if (!data) return <MemberPageSkeleton />;

  const { summary } = data;
  return (
    <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader title="Attendance history" description="Review attendance recorded against your own membership account." />

      <ResponsiveGrid>
        <StatCard title="Recorded services" value={String(summary.totalRecorded)} detail="All available attendance records" icon={ClipboardList} />
        <StatCard title="Present" value={String(summary.present)} detail="Services marked present" icon={CheckCircle2} />
        <StatCard title="Absent" value={String(summary.absent)} detail="Services marked absent" icon={XCircle} />
        <StatCard title="Attendance rate" value={summary.attendanceRate === null ? "—" : `${summary.attendanceRate}%`} detail={summary.lastAttended ? `Last attended ${formatDate(summary.lastAttended)}` : "No attendance recorded yet"} icon={Percent} />
      </ResponsiveGrid>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CalendarCheck2 className="size-5 text-primary" />Service attendance</CardTitle>
          <CardDescription>Search and filter your recorded attendance history.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search service, branch, or date..." className="pl-9" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="Present">Present</SelectItem><SelectItem value="Absent">Absent</SelectItem></SelectContent>
            </Select>
          </div>

          {filteredRecords.length ? (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-2xl text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr><th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3 font-medium">Service</th><th className="px-4 py-3 font-medium">Branch</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 text-right font-medium">Status</th></tr>
                </thead>
                <tbody className="divide-y">
                  {filteredRecords.map((record) => (
                    <tr key={record.id}>
                      <td className="px-4 py-4 whitespace-nowrap font-medium">{formatDate(record.date)}</td>
                      <td className="px-4 py-4">{record.service}</td>
                      <td className="px-4 py-4 text-muted-foreground">{record.branch}</td>
                      <td className="px-4 py-4 text-muted-foreground">{record.category || "Regular service"}</td>
                      <td className="px-4 py-4 text-right"><Badge variant={record.status === "Present" ? "default" : "outline"}>{record.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-xl border border-dashed text-center text-muted-foreground">
              <CalendarCheck2 className="size-7" /><p className="text-sm">No attendance records match your filters.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MemberPageSkeleton() {
  return <div className="space-y-8"><Skeleton className="h-16 w-full max-w-xl" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-36 rounded-xl" />)}</div><Skeleton className="h-96 rounded-xl" /></div>;
}
