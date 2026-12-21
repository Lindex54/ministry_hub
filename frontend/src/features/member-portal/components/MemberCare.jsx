"use client";

import { useEffect, useState } from "react";
import { HandHeart, HeartHandshake, Loader2, MessageCircleHeart, Plus, ShieldCheck, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

const initial = { type: "Prayer", message: "", visibility: "Private", preferredContact: "", preferredDate: "" };
const dateTime = (value) => new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export function MemberCare() {
  const [data, setData] = useState(null); const [error, setError] = useState(null); const [open, setOpen] = useState(false); const [form, setForm] = useState(initial); const [saving, setSaving] = useState(false);
  const load = () => api("/member-care").then(setData);
  useEffect(() => { let active = true; api("/member-care").then((value) => active && setData(value)).catch((reason) => active && setError(reason)); return () => { active = false; }; }, []);
  async function submit() { if (form.message.trim().length < 5) return toast.error("Please provide a little more information."); setSaving(true); try { await api.post("/member-care", form); await load(); setOpen(false); setForm(initial); toast.success("Your request has been submitted privately."); } catch (reason) { toast.error(reason.message || "Could not submit your request."); } finally { setSaving(false); } }
  if (error) return <Alert variant="destructive"><AlertTitle>Could not load pastoral care</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  if (!data) return <PageSkeleton />;
  return <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
    <PageHeader title="Prayer and pastoral care" description="Submit prayer requests, ask for counselling or a pastoral visit, and privately follow their progress." actions={<Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button><Plus />New request</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>New care request</DialogTitle><DialogDescription>Only the appropriate pastoral team can review this request. Confidential staff notes are never displayed here.</DialogDescription></DialogHeader><div className="space-y-4">
      <Field><FieldLabel>Request type</FieldLabel><Select value={form.type} onValueChange={(type) => setForm((v) => ({ ...v, type, visibility: type === "Prayer" ? v.visibility : "Private" }))}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Prayer">Prayer request</SelectItem><SelectItem value="Counselling">Pastoral counselling</SelectItem><SelectItem value="Visit">Pastoral visit</SelectItem></SelectContent></Select></Field>
      {form.type === "Prayer" ? <Field><FieldLabel>Who may see this?</FieldLabel><Select value={form.visibility} onValueChange={(visibility) => setForm((v) => ({ ...v, visibility }))}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Private">Private — pastoral staff only</SelectItem><SelectItem value="Prayer Team">Shareable with prayer team</SelectItem></SelectContent></Select></Field> : null}
      <Field><FieldLabel>Request details</FieldLabel><Textarea rows={5} maxLength={3000} value={form.message} onChange={(e) => setForm((v) => ({ ...v, message: e.target.value }))} /></Field>
      {form.type !== "Prayer" ? <div className="grid gap-4 sm:grid-cols-2"><Field><FieldLabel>Preferred contact method</FieldLabel><Input placeholder="Phone, email, in person..." value={form.preferredContact} onChange={(e) => setForm((v) => ({ ...v, preferredContact: e.target.value }))} /></Field><Field><FieldLabel>Preferred date</FieldLabel><Input type="date" value={form.preferredDate} onChange={(e) => setForm((v) => ({ ...v, preferredDate: e.target.value }))} /></Field></div> : null}
    </div><DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit} disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : <HandHeart />}Submit request</Button></DialogFooter></DialogContent></Dialog>} />
    <ResponsiveGrid><StatCard title="My requests" value={String(data.summary.total)} detail="Submitted care requests" icon={MessageCircleHeart} /><StatCard title="Open" value={String(data.summary.open)} detail="Currently being followed up" icon={HeartHandshake} /><StatCard title="Prayer requests" value={String(data.summary.prayer)} detail="Private or prayer-team requests" icon={HandHeart} /><StatCard title="Pastoral care" value={String(data.summary.pastoral)} detail="Counselling and visit requests" icon={Stethoscope} /></ResponsiveGrid>
    <Alert><ShieldCheck /><AlertTitle>Your privacy is protected</AlertTitle><AlertDescription>You can see the status of each request, but internal confidential pastoral notes are never exposed in the member portal.</AlertDescription></Alert>
    <Card><CardHeader><CardTitle>My care requests</CardTitle><CardDescription>Track requests you have submitted.</CardDescription></CardHeader><CardContent>{data.requests.length ? <div className="space-y-4">{data.requests.map((request) => <article key={request.id} className="rounded-xl border p-5"><div className="flex flex-wrap justify-between gap-2"><div className="flex gap-2"><Badge>{request.type}</Badge><Badge variant="outline">{request.status}</Badge>{request.type === "Prayer" ? <Badge variant="secondary">{request.visibility}</Badge> : null}</div><span className="text-xs text-muted-foreground">{dateTime(request.createdAt)}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6">{request.message}</p>{request.preferredDate ? <p className="mt-3 text-xs text-muted-foreground">Preferred date: {request.preferredDate}</p> : null}</article>)}</div> : <Empty />}</CardContent></Card>
  </div>;
}
function Empty() { return <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed text-center text-muted-foreground"><HandHeart className="size-8" /><p className="text-sm">You have not submitted any care requests.</p></div>; }
function PageSkeleton() { return <div className="space-y-8"><Skeleton className="h-16 w-2/3" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((i) => <Skeleton key={i} className="h-36" />)}</div><Skeleton className="h-96" /></div>; }
