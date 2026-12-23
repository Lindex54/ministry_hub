import {
  BellRing, CalendarDays, CheckCircle2, Church, Clock3, Mail, MapPin,
  Megaphone, MessageSquare, Plus, Repeat2, Search, Send, TicketCheck, Users,
} from "lucide-react";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const schedule = [
  { day: "23", month: "DEC", type: "Service", title: "Midweek Service", branch: "Central Campus", time: "5:30 PM", location: "Main Sanctuary", response: "Planning complete", tone: "secondary" },
  { day: "25", month: "DEC", type: "Event", title: "Christmas Celebration", branch: "All branches", time: "9:00 AM", location: "Central Campus", response: "184 registered", tone: "default" },
  { day: "27", month: "DEC", type: "Service", title: "Sunday Worship Service", branch: "Central Campus", time: "9:00 AM", location: "Main Sanctuary", response: "Reminder scheduled", tone: "outline" },
  { day: "31", month: "DEC", type: "Event", title: "New Year’s Eve Service", branch: "All branches", time: "8:00 PM", location: "Central Campus", response: "Registration open", tone: "default" },
];

const servicePatterns = [
  { name: "Sunday Worship Service", branch: "Central Campus", schedule: "Every Sunday · 9:00 AM", venue: "Main Sanctuary", team: "Worship & Ushers", status: "Active" },
  { name: "Midweek Service", branch: "Central Campus", schedule: "Every Wednesday · 5:30 PM", venue: "Main Sanctuary", team: "Teaching Ministry", status: "Active" },
  { name: "Youth Service", branch: "Kawempe Branch", schedule: "Every Saturday · 3:00 PM", venue: "Youth Hall", team: "Youth Ministry", status: "Active" },
];

const events = [
  { name: "Christmas Celebration", date: "25 December 2026 · 9:00 AM", branch: "All branches", registered: 184, capacity: 300, status: "Registration open" },
  { name: "New Year’s Eve Service", date: "31 December 2026 · 8:00 PM", branch: "All branches", registered: 96, capacity: 250, status: "Registration open" },
  { name: "Young Adults Conference", date: "9 January 2027 · 10:00 AM", branch: "Central Campus", registered: 42, capacity: 120, status: "Draft" },
];

const messages = [
  { title: "Christmas Celebration reminder", audience: "Registered members · 184 recipients", channel: "Email and SMS", time: "24 Dec 2026 · 6:00 PM", status: "Scheduled" },
  { title: "Sunday service reminder", audience: "Central Campus members", channel: "Email", time: "26 Dec 2026 · 5:00 PM", status: "Scheduled" },
  { title: "Young Adults Conference invitation", audience: "Young Adults Ministry", channel: "Email", time: "Not scheduled", status: "Draft" },
];

function ScheduleRow({ item }) {
  return <div className="flex flex-col gap-4 border-b p-4 last:border-b-0 sm:flex-row sm:items-center">
    <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
      <span className="text-[10px] font-bold tracking-wider">{item.month}</span><span className="text-xl font-extrabold leading-none">{item.day}</span>
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{item.title}</h3><Badge variant="outline">{item.type}</Badge></div>
      <p className="mt-1 text-sm text-muted-foreground">{item.branch}</p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock3 className="size-3.5" />{item.time}</span><span className="flex items-center gap-1"><MapPin className="size-3.5" />{item.location}</span></div>
    </div>
    <div className="flex items-center gap-2 sm:flex-col sm:items-end"><Badge variant={item.tone}>{item.response}</Badge><Button variant="ghost" size="sm">View plan</Button></div>
  </div>;
}

function CommunicationRow({ item }) {
  return <div className="flex gap-3 border-b py-4 last:border-b-0">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><BellRing className="size-4" /></span>
    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium">{item.title}</p><Badge variant={item.status === "Draft" ? "outline" : "secondary"}>{item.status}</Badge></div><p className="mt-1 text-xs text-muted-foreground">{item.audience}</p><p className="mt-1 text-xs text-muted-foreground">{item.channel} · {item.time}</p></div>
  </div>;
}

export function ServicesEventsPage() {
  return <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
    <PageHeader
      title="Services & events"
      description="Plan church gatherings, coordinate teams, manage registrations, and prepare communication with members."
      actions={<><Button variant="outline"><Plus />Create event</Button><Button><CalendarDays />Schedule service</Button></>}
    />

    <ResponsiveGrid>
      <StatCard title="Upcoming gatherings" value="7" detail="Services and events ahead" icon={CalendarDays} />
      <StatCard title="Services this week" value="3" detail="Across active branches" icon={Church} />
      <StatCard title="Event registrations" value="322" detail="Across open registrations" icon={TicketCheck} />
      <StatCard title="Messages scheduled" value="2" detail="Member reminders ready" icon={BellRing} />
    </ResponsiveGrid>

    <Tabs defaultValue="overview">
      <TabsList className="h-auto flex-wrap">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="services">Services</TabsTrigger>
        <TabsTrigger value="events">Events</TabsTrigger>
        <TabsTrigger value="communication">Member communication</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-6 space-y-6">
        <div className="grid items-start gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <Card>
            <CardHeader className="border-b sm:flex-row sm:items-center sm:justify-between"><div><CardTitle>Upcoming schedule</CardTitle><CardDescription>Services and events ordered by their next occurrence.</CardDescription></div><div className="relative mt-3 sm:mt-0"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="w-full pl-9 sm:w-64" placeholder="Search schedule..." /></div></CardHeader>
            <CardContent className="p-0">{schedule.map((item) => <ScheduleRow key={`${item.type}-${item.title}`} item={item} />)}</CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader className="flex-row items-start justify-between"><div><CardTitle>Member communication</CardTitle><CardDescription>Messages connected to upcoming gatherings.</CardDescription></div><Button size="icon" variant="outline" aria-label="Compose member message"><Megaphone /></Button></CardHeader>
              <CardContent>{messages.slice(0, 2).map((item) => <CommunicationRow key={item.title} item={item} />)}<Button variant="outline" className="mt-4 w-full"><Send />Compose message</Button></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Planning readiness</CardTitle><CardDescription>Preparation across upcoming gatherings.</CardDescription></CardHeader>
              <CardContent className="space-y-4">{[["Schedules confirmed", "6 of 7"], ["Teams assigned", "5 of 7"], ["Communication ready", "4 of 7"]].map(([label, value], index) => <div key={label}><div className="mb-2 flex justify-between text-sm"><span>{label}</span><span className="font-semibold">{value}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${[86, 71, 57][index]}%` }} /></div></div>)}</CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="services" className="mt-6">
        <Card><CardHeader className="border-b"><CardTitle>Service schedules</CardTitle><CardDescription>Recurring service patterns used for planning, attendance, teams, and reminders.</CardDescription></CardHeader><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full min-w-4xl text-left text-sm"><thead className="bg-muted/50 text-xs text-muted-foreground"><tr><th className="p-4">Service</th><th className="p-4">Branch</th><th className="p-4">Schedule</th><th className="p-4">Venue</th><th className="p-4">Serving team</th><th className="p-4 text-right">Status</th></tr></thead><tbody className="divide-y">{servicePatterns.map((service) => <tr key={service.name}><td className="p-4 font-semibold">{service.name}</td><td className="p-4">{service.branch}</td><td className="p-4"><span className="flex items-center gap-2"><Repeat2 className="size-4 text-primary" />{service.schedule}</span></td><td className="p-4 text-muted-foreground">{service.venue}</td><td className="p-4 text-muted-foreground">{service.team}</td><td className="p-4 text-right"><Badge variant="secondary">{service.status}</Badge></td></tr>)}</tbody></table></div></CardContent></Card>
      </TabsContent>

      <TabsContent value="events" className="mt-6">
        <div className="grid gap-6 lg:grid-cols-3">{events.map((event) => { const progress = Math.round((event.registered / event.capacity) * 100); return <Card key={event.name}><CardHeader><div className="flex items-start justify-between gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><CalendarDays className="size-5" /></span><Badge variant={event.status === "Draft" ? "outline" : "default"}>{event.status}</Badge></div><CardTitle className="pt-2">{event.name}</CardTitle><CardDescription>{event.date}</CardDescription></CardHeader><CardContent><p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" />{event.branch}</p><div className="mt-5"><div className="mb-2 flex justify-between text-sm"><span>Registrations</span><span className="font-semibold">{event.registered} / {event.capacity}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} /></div></div><Button variant="outline" className="mt-5 w-full">View event plan</Button></CardContent></Card>; })}</div>
      </TabsContent>

      <TabsContent value="communication" className="mt-6">
        <div className="grid items-start gap-6 xl:grid-cols-[0.7fr_1.3fr]">
          <Card><CardHeader><CardTitle>Communication plan</CardTitle><CardDescription>Prepare messages that will later be delivered to relevant members.</CardDescription></CardHeader><CardContent className="space-y-3"><div className="rounded-xl border p-4"><p className="flex items-center gap-2 font-medium"><Users className="size-4 text-primary" />Choose recipients</p><p className="mt-1 text-sm text-muted-foreground">Target a branch, ministry, service, event registration list, or selected members.</p></div><div className="rounded-xl border p-4"><p className="flex items-center gap-2 font-medium"><Mail className="size-4 text-primary" />Select delivery channels</p><p className="mt-1 text-sm text-muted-foreground">Prepare email and SMS communication according to member preferences.</p></div><div className="rounded-xl border p-4"><p className="flex items-center gap-2 font-medium"><Clock3 className="size-4 text-primary" />Choose delivery time</p><p className="mt-1 text-sm text-muted-foreground">Send immediately or schedule communication before a gathering.</p></div><Button className="w-full"><MessageSquare />Create communication</Button></CardContent></Card>
          <Card><CardHeader className="border-b"><CardTitle>Planned communication</CardTitle><CardDescription>Draft and scheduled messages associated with services and events.</CardDescription></CardHeader><CardContent>{messages.map((item) => <CommunicationRow key={item.title} item={item} />)}</CardContent></Card>
        </div>
      </TabsContent>
    </Tabs>
  </div>;
}
