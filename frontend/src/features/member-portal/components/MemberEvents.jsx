"use client";

import { useEffect, useState } from "react";
import { BellRing, CalendarDays, CheckCircle2, Church, Clock3, Loader2, MapPin, TicketCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";

const today = new Date().toISOString().slice(0, 10);
const dateText = (value) => new Intl.DateTimeFormat("en-UG", { weekday: "short", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${String(value).slice(0, 10)}T12:00:00`));

export function MemberEvents() {
  const [data, setData] = useState(null); const [error, setError] = useState(null); const [working, setWorking] = useState("");
  useEffect(() => { let active = true; api("/member-events").then((value) => active && setData(value)).catch((reason) => active && setError(reason)); return () => { active = false; }; }, []);
  async function update(event, action, body) {
    setWorking(`${event.id}-${action}`);
    try { setData(await api.patch(`/member-events/${event.id}/${action}`, body)); toast.success("Event response updated."); }
    catch (reason) { toast.error(reason.message || "Could not update this event."); }
    finally { setWorking(""); }
  }
  if (error) return <Alert variant="destructive"><AlertTitle>Could not load events</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  if (!data) return <PageSkeleton />;
  return <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
    <PageHeader title="Events and services" description="Your church calendar, event details, registrations, attendance confirmations, and reminder preferences." />
    <ResponsiveGrid><StatCard title="Upcoming events" value={String(data.summary.upcoming)} detail="For your branch and church" icon={CalendarDays} /><StatCard title="Registered" value={String(data.summary.registered)} detail="Events you plan to attend" icon={TicketCheck} /><StatCard title="Church-wide" value={String(data.summary.churchWide)} detail="Open across all branches" icon={Church} /><StatCard title="Reminders" value={String(data.summary.reminders)} detail="Registered event reminders" icon={BellRing} /></ResponsiveGrid>
    <Card><CardHeader><CardTitle>Church calendar</CardTitle><CardDescription>Upcoming events appear first, followed by recent events awaiting attendance confirmation.</CardDescription></CardHeader><CardContent>
      {data.events.length ? <div className="grid gap-4 lg:grid-cols-2">{data.events.map((event) => { const upcoming = String(event.date) >= today; return <article key={event.id} className="rounded-xl border p-5">
        <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{event.name}</h2><p className="mt-1 text-sm text-muted-foreground">{event.branch}</p></div><Badge variant={upcoming ? "default" : "secondary"}>{upcoming ? event.rsvpStatus : event.attendanceStatus}</Badge></div>
        <div className="mt-4 space-y-2 text-sm text-muted-foreground"><p className="flex items-center gap-2"><CalendarDays className="size-4" />{dateText(event.date)}</p>{event.time ? <p className="flex items-center gap-2"><Clock3 className="size-4" />{event.time}</p> : null}<p className="flex items-center gap-2"><MapPin className="size-4" />{event.location || event.branch}</p></div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">{upcoming ? <>{event.rsvpStatus !== "Registered" ? <Button size="sm" onClick={() => update(event, "rsvp", { status: "Registered" })} disabled={working}><TicketCheck />Register / RSVP</Button> : <Button size="sm" variant="outline" onClick={() => update(event, "rsvp", { status: "Declined" })} disabled={working}><XCircle />Cancel RSVP</Button>}{event.rsvpStatus === "Registered" ? <label className="ml-auto flex items-center gap-2 text-sm"><BellRing className="size-4" />Reminder<Switch checked={event.reminderEnabled} onCheckedChange={(enabled) => update(event, "reminder", { enabled })} /></label> : null}</> : <><Button size="sm" variant={event.attendanceStatus === "Confirmed" ? "default" : "outline"} onClick={() => update(event, "attendance", { status: "Confirmed" })} disabled={working}><CheckCircle2 />I attended</Button><Button size="sm" variant="outline" onClick={() => update(event, "attendance", { status: "Unable" })} disabled={working}>Unable to attend</Button></>}</div>
      </article>; })}</div> : <Empty icon={CalendarDays} text="No church or branch events are currently available." />}
    </CardContent></Card>
  </div>;
}
function Empty({ icon: Icon, text }) { return <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-xl border border-dashed text-muted-foreground"><Icon className="size-8" /><p className="text-sm">{text}</p></div>; }
function PageSkeleton() { return <div className="space-y-8"><Skeleton className="h-16 w-2/3" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((i) => <Skeleton key={i} className="h-36" />)}</div><Skeleton className="h-96" /></div>; }
