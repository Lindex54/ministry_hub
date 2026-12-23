"use client";

import Link from "next/link";
import { AlertTriangle, FileSpreadsheet, RotateCcw, UserPlus, Users, UserRoundCheck } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FadeIn } from "@/components/shared/Motion";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { useVisitors } from "../VisitorsProvider";
import { useOutreach } from "@/features/outreach/OutreachProvider";
import { useAttendance } from "@/features/attendance/AttendanceProvider";
import { getFirstVisit, getFollowUpStatus, getLatestVisit, getVisitType, getVisitorName } from "../data/visitors.mock";
import { VisitorsTable } from "./VisitorsTable";

function formatCsvCell(value) {
  let text = String(value ?? "");

  // Prevent spreadsheet applications from interpreting exported user data as formulas.
  if (/^[=+\-@]/.test(text)) text = `'${text}`;

  return `"${text.replaceAll('"', '""')}"`;
}

export function VisitorsOverview() {
  const { visitors: sourceVisitors, loading, error } = useVisitors();
  const { getPersonTasks } = useOutreach();
  const { getVisitorWithAttendance } = useAttendance();
  const visitors = sourceVisitors.map((visitor) => ({ ...getVisitorWithAttendance(visitor), followUps: getPersonTasks(`visitor:${visitor.id}`).map((task) => ({ ...task, date: task.scheduledDate })) }));
  const stats = {
    total: visitors.length,
    newVisitors: visitors.filter((visitor) => getVisitType(visitor) === "New").length,
    returning: visitors.filter((visitor) => getVisitType(visitor) === "Returning").length,
    pending: visitors.filter((visitor) => ["Pending", "In Progress"].includes(getFollowUpStatus(visitor))).length,
  };

  function exportVisitors() {
    if (!visitors.length) { toast.info("There are no visitor records to export yet."); return; }
    const rows = [
      ["Name", "Phone", "Email", "Visit type", "First visit", "Last visit", "Latest service", "Follow-up status"],
      ...visitors.map((visitor) => [
        getVisitorName(visitor),
        visitor.phone,
        visitor.email,
        getVisitType(visitor),
        getFirstVisit(visitor)?.date ?? "",
        getLatestVisit(visitor)?.date ?? "",
        getLatestVisit(visitor)?.service ?? "",
        getFollowUpStatus(visitor),
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(formatCsvCell).join(",")).join("\r\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ministry-hub-visitors-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Visitor records exported to CSV.");
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader
        title="Visitors"
        description="Welcome visitors, record their attendance, and coordinate thoughtful follow-up."
        actions={<>
          <Button variant="outline" className="border-primary/30 text-foreground hover:border-primary/60 hover:bg-primary/10 hover:text-foreground dark:hover:bg-primary/15" onClick={exportVisitors}><FileSpreadsheet />Export to CSV</Button>
          <Button asChild><Link href="/visitors/new"><UserPlus />Register visitor</Link></Button>
        </>}
      />

      {error ? (
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertTitle>Could not load visitors</AlertTitle>
          <AlertDescription>Check that the backend server is running, then refresh this page.</AlertDescription>
        </Alert>
      ) : null}

      <FadeIn><ResponsiveGrid>
        <StatCard title="Total visitors" value={stats.total.toLocaleString()} detail="Unique visitor records" icon={Users} />
        <StatCard title="New visitors" value={stats.newVisitors.toLocaleString()} detail="One recorded visit" icon={UserPlus} />
        <StatCard title="Returning visitors" value={stats.returning.toLocaleString()} detail="Two or more recorded visits" icon={RotateCcw} />
        <StatCard title="Pending follow-ups" value={stats.pending.toLocaleString()} detail="Pending or currently in progress" icon={UserRoundCheck} />
      </ResponsiveGrid></FadeIn>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Visitors directory</CardTitle>
          <CardDescription>Search, filter, sort, export, and manage visitor records and follow-ups.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <p className="py-6 text-sm text-muted-foreground">Loading visitors…</p> : <VisitorsTable />}
        </CardContent>
      </Card>
    </div>
  );
}
