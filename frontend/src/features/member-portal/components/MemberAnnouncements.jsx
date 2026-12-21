"use client";

import { useEffect, useMemo, useState } from "react";
import { BellRing, Check, Church, Loader2, Mail, Megaphone, Network, Save, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";

const typeStyles = {
  General: { icon: Church, className: "border-primary/20 bg-primary/10 text-primary" },
  Branch: { icon: Megaphone, className: "border-cyan-500/20 bg-cyan-500/10 text-cyan-500" },
  Ministry: { icon: Network, className: "border-violet-500/20 bg-violet-500/10 text-violet-500" },
};

function formatTimestamp(value) {
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function MemberAnnouncements() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const [preferences, setPreferences] = useState({ emailEnabled: true, smsEnabled: true });
  const [preferencesDirty, setPreferencesDirty] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api("/member-announcements")
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setPreferences(result.preferences);
      })
      .catch((requestError) => { if (!cancelled) setError(requestError); });
    return () => { cancelled = true; };
  }, []);

  const filteredAnnouncements = useMemo(() => {
    if (!data) return [];
    if (filter === "unread") return data.announcements.filter((announcement) => !announcement.read);
    if (filter === "all") return data.announcements;
    return data.announcements.filter((announcement) => announcement.type === filter);
  }, [data, filter]);

  async function markRead(announcementId) {
    try {
      await api.patch(`/member-announcements/${announcementId}/read`, {});
      setData((current) => ({
        ...current,
        summary: { ...current.summary, unread: Math.max(0, current.summary.unread - 1) },
        announcements: current.announcements.map((item) => item.id === announcementId ? { ...item, read: true } : item),
      }));
    } catch (requestError) {
      toast.error(requestError.message || "Could not mark this announcement as read.");
    }
  }

  function changePreference(name, enabled) {
    setPreferences((current) => ({ ...current, [name]: enabled }));
    setPreferencesDirty(true);
  }

  async function savePreferences() {
    setSavingPreferences(true);
    try {
      const updated = await api.patch("/member-announcements/preferences", preferences);
      setPreferences(updated);
      setPreferencesDirty(false);
      toast.success("Communication preferences updated.");
    } catch (requestError) {
      toast.error(requestError.message || "Could not update your communication preferences.");
    } finally {
      setSavingPreferences(false);
    }
  }

  if (error) return <Alert variant="destructive" className="mx-auto max-w-3xl"><AlertTitle>Could not load announcements</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  if (!data) return <AnnouncementsSkeleton />;

  return (
    <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader title="Announcements and communication" description="Keep up with church-wide news, branch notices, and messages from your ministries." />

      <ResponsiveGrid>
        <StatCard title="Announcements" value={String(data.summary.total)} detail="Currently available to you" icon={BellRing} />
        <StatCard title="Unread" value={String(data.summary.unread)} detail="Messages awaiting your attention" icon={Mail} />
        <StatCard title="Branch notices" value={String(data.summary.branchNotices)} detail="Updates for your home branch" icon={Megaphone} />
        <StatCard title="Ministry messages" value={String(data.summary.ministryMessages)} detail="Updates from your ministries" icon={Network} />
      </ResponsiveGrid>

      <div className="grid items-start gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader className="flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div><CardTitle>Messages for you</CardTitle><CardDescription>Announcements are automatically limited to your church, branch, and assigned ministries.</CardDescription></div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-full sm:w-52"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All announcements</SelectItem><SelectItem value="unread">Unread only</SelectItem><SelectItem value="General">General church</SelectItem><SelectItem value="Branch">My branch</SelectItem><SelectItem value="Ministry">My ministries</SelectItem></SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {filteredAnnouncements.length ? (
              <div className="space-y-4">
                {filteredAnnouncements.map((announcement) => {
                  const TypeIcon = typeStyles[announcement.type]?.icon || BellRing;
                  return (
                    <article key={announcement.id} className={`rounded-xl border p-4 sm:p-5 ${announcement.read ? "bg-card" : "border-primary/25 bg-primary/[0.03]"}`}>
                      <div className="flex items-start gap-4">
                        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${typeStyles[announcement.type]?.className}`}><TypeIcon className="size-5" /></span>
                        <div className="min-w-0 flex-1 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{announcement.title}</h2>{!announcement.read ? <span className="size-2 rounded-full bg-primary" aria-label="Unread" /> : null}</div><p className="mt-1 text-xs text-muted-foreground">{announcement.audience} · {formatTimestamp(announcement.publishedAt)}</p></div>
                            <Badge variant="outline" className={typeStyles[announcement.type]?.className}>{announcement.type}</Badge>
                          </div>
                          <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{announcement.message}</p>
                          {!announcement.read ? <Button size="sm" variant="outline" onClick={() => markRead(announcement.id)}><Check />Mark as read</Button> : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl border border-dashed text-center"><BellRing className="size-9 text-muted-foreground" /><div><p className="font-semibold">No announcements found</p><p className="mt-1 text-sm text-muted-foreground">New church, branch, and ministry messages will appear here.</p></div></div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Communication preferences</CardTitle><CardDescription>Choose whether Ministry Hub may contact you through email and SMS.</CardDescription></CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-start justify-between gap-4 rounded-xl border p-4">
              <div className="flex gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Mail className="size-4" /></span><div><p className="text-sm font-medium">Email messages</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Receive church communications at your recorded email address.</p></div></div>
              <Switch checked={preferences.emailEnabled} onCheckedChange={(enabled) => changePreference("emailEnabled", enabled)} aria-label="Email messages" />
            </div>
            <div className="flex items-start justify-between gap-4 rounded-xl border p-4">
              <div className="flex gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Smartphone className="size-4" /></span><div><p className="text-sm font-medium">SMS messages</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Receive church communications at your primary phone number.</p></div></div>
              <Switch checked={preferences.smsEnabled} onCheckedChange={(enabled) => changePreference("smsEnabled", enabled)} aria-label="SMS messages" />
            </div>
            <Button className="w-full" onClick={savePreferences} disabled={!preferencesDirty || savingPreferences}>{savingPreferences ? <Loader2 className="animate-spin" /> : <Save />}Save preferences</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AnnouncementsSkeleton() {
  return <div className="space-y-8"><Skeleton className="h-16 w-full max-w-2xl" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-36 rounded-xl" />)}</div><div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]"><Skeleton className="h-[32rem] rounded-xl" /><Skeleton className="h-80 rounded-xl" /></div></div>;
}
