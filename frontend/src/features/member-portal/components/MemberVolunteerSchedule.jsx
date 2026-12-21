"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BellRing, CalendarClock, CheckCircle2, Clock3, HandHelping, Loader2,
  MapPin, RefreshCcw, UserRoundCheck, UsersRound, XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

const statusStyles = {
  Pending: "border-warning/20 bg-warning/10 text-warning",
  Accepted: "border-success/20 bg-success/10 text-success",
  Declined: "border-destructive/20 bg-destructive/10 text-destructive",
  "Replacement Requested": "border-primary/20 bg-primary/10 text-primary",
};

function formatDate(value) {
  return new Intl.DateTimeFormat("en-UG", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    .format(new Date(`${String(value).slice(0, 10)}T12:00:00`));
}

function formatTime(value) {
  if (!value) return "Time to be confirmed";
  const [hour, minute] = String(value).split(":");
  return new Intl.DateTimeFormat("en-UG", { hour: "numeric", minute: "2-digit" })
    .format(new Date(2026, 0, 1, Number(hour), Number(minute)));
}

function formatTimestamp(value) {
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function MemberVolunteerSchedule() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [workingId, setWorkingId] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState("");

  const loadSchedule = useCallback(async () => {
    const result = await api("/member-volunteer-schedule");
    setData(result);
    setError(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api("/member-volunteer-schedule")
      .then((result) => { if (!cancelled) setData(result); })
      .catch((requestError) => { if (!cancelled) setError(requestError); });
    return () => { cancelled = true; };
  }, []);

  async function acceptAssignment(assignment) {
    setWorkingId(assignment.id);
    try {
      await api.patch(`/member-volunteer-schedule/assignments/${assignment.id}/respond`, { response: "Accepted", note: "" });
      await loadSchedule();
      toast.success("Volunteer assignment accepted.");
    } catch (requestError) {
      toast.error(requestError.message || "Could not accept this assignment.");
    } finally {
      setWorkingId(null);
    }
  }

  function openDialog(type, assignment) {
    setDialog({ type, assignment });
    setMessage("");
  }

  async function submitDialog() {
    if (!dialog) return;
    if (dialog.type === "replacement" && message.trim().length < 3) {
      toast.error("Please briefly explain why you need a replacement.");
      return;
    }
    setWorkingId(dialog.assignment.id);
    try {
      if (dialog.type === "decline") {
        await api.patch(`/member-volunteer-schedule/assignments/${dialog.assignment.id}/respond`, { response: "Declined", note: message });
        toast.success("Volunteer assignment declined.");
      } else {
        await api.post(`/member-volunteer-schedule/assignments/${dialog.assignment.id}/replacement-request`, { reason: message });
        toast.success("Replacement request submitted.");
      }
      setDialog(null);
      setMessage("");
      await loadSchedule();
    } catch (requestError) {
      toast.error(requestError.message || "Could not update this assignment.");
    } finally {
      setWorkingId(null);
    }
  }

  async function markNotificationRead(notificationId) {
    try {
      await api.patch(`/member-volunteer-schedule/notifications/${notificationId}/read`, {});
      setData((current) => ({
        ...current,
        summary: { ...current.summary, unreadNotifications: Math.max(0, current.summary.unreadNotifications - 1) },
        notifications: current.notifications.map((item) => item.id === notificationId ? { ...item, read: true } : item),
      }));
    } catch (requestError) {
      toast.error(requestError.message || "Could not mark this notification as read.");
    }
  }

  if (error) return <Alert variant="destructive" className="mx-auto max-w-3xl"><AlertTitle>Could not load your volunteer schedule</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  if (!data) return <VolunteerScheduleSkeleton />;

  return (
    <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader title="Volunteer schedule" description="Review upcoming assignments, respond to them, and request a replacement when necessary." />

      <ResponsiveGrid>
        <StatCard title="Upcoming assignments" value={String(data.summary.upcoming)} detail="Your current volunteer schedule" icon={CalendarClock} />
        <StatCard title="Awaiting response" value={String(data.summary.pending)} detail="Accept or decline these assignments" icon={Clock3} />
        <StatCard title="Accepted" value={String(data.summary.accepted)} detail="Assignments you have confirmed" icon={UserRoundCheck} />
        <StatCard title="Schedule updates" value={String(data.summary.unreadNotifications)} detail="Unread change notifications" icon={BellRing} />
      </ResponsiveGrid>

      <div className="grid items-start gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><UsersRound className="size-5 text-primary" />Upcoming assignments</CardTitle><CardDescription>Assignments created for your ministries and church branch.</CardDescription></CardHeader>
          <CardContent>
            {data.assignments.length ? (
              <div className="space-y-4">
                {data.assignments.map((assignment) => (
                  <article key={assignment.id} className="rounded-xl border p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <span className="text-[10px] font-semibold uppercase">{new Date(`${assignment.date}T12:00:00`).toLocaleDateString("en-UG", { month: "short" })}</span>
                        <span className="text-xl font-bold leading-none">{new Date(`${assignment.date}T12:00:00`).getDate()}</span>
                      </div>
                      <div className="min-w-0 flex-1 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div><h2 className="font-semibold">{assignment.role}</h2><p className="text-sm text-muted-foreground">{assignment.ministry}</p></div>
                          <Badge variant="outline" className={statusStyles[assignment.status]}>{assignment.status}</Badge>
                        </div>
                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5"><CalendarClock className="size-4" />{formatDate(assignment.date)}</span>
                          <span className="flex items-center gap-1.5"><Clock3 className="size-4" />{formatTime(assignment.startTime)}{assignment.endTime ? ` – ${formatTime(assignment.endTime)}` : ""}</span>
                          <span className="flex items-center gap-1.5"><MapPin className="size-4" />{assignment.location || assignment.branch}</span>
                        </div>
                        {assignment.instructions ? <p className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">{assignment.instructions}</p> : null}
                        {assignment.replacementReason ? <p className="text-sm"><span className="font-medium">Replacement reason:</span> {assignment.replacementReason}</p> : null}
                        <div className="flex flex-wrap gap-2 border-t pt-3">
                          {assignment.status === "Pending" ? <><Button size="sm" onClick={() => acceptAssignment(assignment)} disabled={workingId === assignment.id}>{workingId === assignment.id ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}Accept assignment</Button><Button size="sm" variant="outline" onClick={() => openDialog("decline", assignment)}><XCircle />Decline</Button></> : null}
                          {assignment.status === "Accepted" ? <Button size="sm" variant="outline" onClick={() => openDialog("replacement", assignment)}><RefreshCcw />Request a replacement</Button> : null}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-xl border border-dashed text-center"><HandHelping className="size-9 text-muted-foreground" /><div><p className="font-semibold">No upcoming assignments</p><p className="mt-1 text-sm text-muted-foreground">New volunteer assignments will appear here.</p></div></div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BellRing className="size-5 text-primary" />Schedule notifications</CardTitle><CardDescription>Updates appear when an assignment’s schedule changes.</CardDescription></CardHeader>
          <CardContent>
            {data.notifications.length ? (
              <div className="divide-y">
                {data.notifications.map((notification) => (
                  <div key={notification.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <span className={`mt-1 size-2 shrink-0 rounded-full ${notification.read ? "bg-muted-foreground/30" : "bg-primary"}`} />
                      <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{notification.title}</p><p className="mt-1 text-sm text-muted-foreground">{notification.message}</p><p className="mt-2 text-xs text-muted-foreground">{formatTimestamp(notification.createdAt)}</p></div>
                    </div>
                    {!notification.read ? <Button size="sm" variant="ghost" className="ml-5" onClick={() => markNotificationRead(notification.id)}>Mark as read</Button> : null}
                  </div>
                ))}
              </div>
            ) : <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-center text-muted-foreground"><BellRing className="size-7" /><p className="text-sm">No schedule changes have been posted.</p></div>}
          </CardContent>
        </Card>
      </div>

      <Dialog open={Boolean(dialog)} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialog?.type === "replacement" ? "Request a replacement" : "Decline assignment"}</DialogTitle>
            <DialogDescription>{dialog?.type === "replacement" ? "Explain why you cannot complete this accepted assignment." : "You may add a short reason for declining this assignment."}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="volunteer-response-message">{dialog?.type === "replacement" ? "Reason" : "Reason (optional)"}</FieldLabel>
            <Textarea id="volunteer-response-message" rows={4} maxLength={500} value={message} onChange={(event) => setMessage(event.target.value)} />
          </Field>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setDialog(null)}>Cancel</Button><Button type="button" onClick={submitDialog} disabled={workingId === dialog?.assignment.id}>{workingId === dialog?.assignment.id ? <Loader2 className="animate-spin" /> : null}{dialog?.type === "replacement" ? "Submit request" : "Decline assignment"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VolunteerScheduleSkeleton() {
  return <div className="space-y-8"><Skeleton className="h-16 w-full max-w-xl" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-36 rounded-xl" />)}</div><div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]"><Skeleton className="h-[32rem] rounded-xl" /><Skeleton className="h-80 rounded-xl" /></div></div>;
}
