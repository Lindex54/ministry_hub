"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2, ChevronLeft, ChevronRight, Clock3, Eye, EyeOff, KeyRound, Laptop, Loader2,
  LockKeyhole, Mail, MapPin, ShieldCheck, UserRound, XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z.string().min(8, "Use at least 8 characters."),
  confirmPassword: z.string().min(1, "Confirm your new password."),
}).refine((values) => values.newPassword === values.confirmPassword, {
  message: "The new passwords do not match.",
  path: ["confirmPassword"],
}).refine((values) => values.currentPassword !== values.newPassword, {
  message: "Choose a password different from your current password.",
  path: ["newPassword"],
});

function dateTime(value) {
  if (!value) return "Not recorded";
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function deviceName(userAgent) {
  if (!userAgent) return "Unknown device";
  const browser = userAgent.includes("Edg/") ? "Microsoft Edge"
    : userAgent.includes("Chrome/") ? "Google Chrome"
      : userAgent.includes("Firefox/") ? "Mozilla Firefox"
        : userAgent.includes("Safari/") ? "Safari" : "Browser";
  const platform = userAgent.includes("Windows") ? "Windows"
    : userAgent.includes("Android") ? "Android"
      : userAgent.includes("iPhone") || userAgent.includes("iPad") ? "iOS"
        : userAgent.includes("Mac OS") ? "macOS" : "device";
  return `${browser} on ${platform}`;
}

function AccountDetail({ icon: Icon, label, value }) {
  return <div className="flex min-w-0 items-start gap-3 rounded-xl border bg-muted/20 p-4">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-4" /></span>
    <div className="min-w-0"><p className="text-xs text-muted-foreground">{label}</p><p className="truncate text-sm font-semibold">{value || "Not provided"}</p></div>
  </div>;
}

function PasswordField({ form, name, label, visible, autoComplete }) {
  const error = form.formState.errors[name];
  return <Field data-invalid={Boolean(error)}>
    <FieldLabel htmlFor={`security-${name}`}>{label}</FieldLabel>
    <Input id={`security-${name}`} type={visible ? "text" : "password"} autoComplete={autoComplete} {...form.register(name)} />
    {error ? <FieldError errors={[error]} /> : null}
  </Field>;
}

export function MemberSecurity() {
  const { changePassword } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [changing, setChanging] = useState(false);
  const [visible, setVisible] = useState(false);
  const [activityPage, setActivityPage] = useState(1);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const form = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" } });

  const loadSecurity = useCallback(async () => {
    setLoadingActivity(true);
    try { setData(await api(`/member-security?page=${activityPage}`)); setError(null); }
    catch (requestError) { setError(requestError); }
    finally { setLoadingActivity(false); }
  }, [activityPage]);

  useEffect(() => { loadSecurity(); }, [loadSecurity]);

  async function updatePassword(values) {
    setChanging(true);
    try {
      await changePassword(values);
      form.reset();
      setVisible(false);
      toast.success("Your password has been changed.");
      window.setTimeout(loadSecurity, 500);
    } catch (requestError) {
      toast.error(requestError.message || "Could not change your password.");
    } finally { setChanging(false); }
  }

  if (error) return <Alert variant="destructive"><AlertTitle>Could not load account security</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  if (!data) return <SecuritySkeleton />;
  const { account, summary, activity } = data;

  return <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
    <PageHeader title="Account & security" description="Review your sign-in details, protect your account, and monitor recent security activity." actions={<Badge variant={account.status === "Active" ? "default" : "destructive"}>{account.status} account</Badge>} />

    <ResponsiveGrid>
      <StatCard title="Account status" value={account.status} detail="Your Ministry Hub access" icon={ShieldCheck} />
      <StatCard title="Account role" value={account.role} detail="Member portal permissions" icon={UserRound} />
      <StatCard title="Successful sign-ins" value={String(summary.successfulLogins)} detail="Recorded for this account" icon={CheckCircle2} />
      <StatCard title="Last sign-in" value={account.lastLoginAt ? new Intl.DateTimeFormat("en-UG", { month: "short", day: "numeric" }).format(new Date(account.lastLoginAt)) : "—"} detail={dateTime(account.lastLoginAt)} icon={Clock3} />
    </ResponsiveGrid>

    <div className="grid items-stretch gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <div className="flex h-full flex-col gap-6">
        <Card className="flex-1">
          <CardHeader><CardTitle>Account details</CardTitle><CardDescription>These are the credentials and access details linked to your member account.</CardDescription></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            <AccountDetail icon={UserRound} label="Full name" value={account.name} />
            <AccountDetail icon={UserRound} label="Username" value={account.username} />
            <AccountDetail icon={Mail} label="Account email" value={account.email} />
            <AccountDetail icon={ShieldCheck} label="Role" value={account.role} />
            <AccountDetail icon={Clock3} label="Account created" value={dateTime(account.createdAt)} />
            <AccountDetail icon={KeyRound} label="Password last changed" value={dateTime(account.passwordChangedAt)} />
          </CardContent>
          <CardContent className="border-t pt-5"><Button variant="outline" asChild><Link href="/member/profile"><UserRound />Open my profile</Link></Button></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Sign-in overview</CardTitle><CardDescription>Activity recorded only for your own account.</CardDescription></CardHeader>
          <CardContent className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-muted/40 p-3"><p className="text-2xl font-bold text-emerald-500">{summary.successfulLogins}</p><p className="text-xs text-muted-foreground">Successful</p></div>
            <div className="rounded-xl bg-muted/40 p-3"><p className="text-2xl font-bold text-destructive">{summary.failedLogins}</p><p className="text-xs text-muted-foreground">Failed</p></div>
            <div className="rounded-xl bg-muted/40 p-3"><p className="text-2xl font-bold text-primary">{summary.distinctIps}</p><p className="text-xs text-muted-foreground">Locations</p></div>
          </CardContent>
        </Card>
      </div>

      <div className="flex h-full flex-col gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><LockKeyhole className="size-5 text-primary" />Change password</CardTitle><CardDescription>Confirm your current password before choosing a new one.</CardDescription></CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(updatePassword)} noValidate>
              <PasswordField form={form} name="currentPassword" label="Current password" visible={visible} autoComplete="current-password" />
              <div className="grid gap-4 sm:grid-cols-2">
                <PasswordField form={form} name="newPassword" label="New password" visible={visible} autoComplete="new-password" />
                <PasswordField form={form} name="confirmPassword" label="Confirm new password" visible={visible} autoComplete="new-password" />
              </div>
              <p className="text-xs text-muted-foreground">Use at least 8 characters and avoid a password you use elsewhere.</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={changing}>{changing ? <Loader2 className="animate-spin" /> : <KeyRound />}Update password</Button>
                <Button type="button" variant="ghost" onClick={() => setVisible((current) => !current)}>{visible ? <EyeOff /> : <Eye />}{visible ? "Hide" : "Show"} passwords</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="flex flex-1 flex-col">
          <CardHeader><CardTitle>Recent security activity</CardTitle><CardDescription>Recent sign-ins and password changes for this account.</CardDescription></CardHeader>
          <CardContent className="flex flex-1 flex-col">
            {activity.data.length ? <div className={`divide-y rounded-xl border transition-opacity ${loadingActivity ? "opacity-60" : "opacity-100"}`}>
              {activity.data.map((entry) => <div key={entry.id} className="flex items-start gap-3 p-4">
                <span className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${entry.outcome === "Success" ? "bg-emerald-500/10 text-emerald-500" : "bg-destructive/10 text-destructive"}`}>
                  {entry.outcome === "Success" ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
                </span>
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-medium">{entry.type}</p><Badge variant={entry.outcome === "Success" ? "secondary" : "destructive"}>{entry.outcome}</Badge></div><p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Laptop className="size-3" />{deviceName(entry.userAgent)}</p><p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" />{entry.ipAddress || "Location unavailable"}</p></div>
                <time className="shrink-0 text-right text-xs text-muted-foreground">{dateTime(entry.createdAt)}</time>
              </div>)}
            </div> : <div className="flex min-h-40 flex-1 flex-col items-center justify-center gap-3 text-center text-muted-foreground"><ShieldCheck className="size-8" /><p className="text-sm">No security activity has been recorded yet.</p></div>}
            {activity.pagination.total > 0 ? <div className="mt-auto flex flex-col gap-2 border-t pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>Showing {activity.data.length} of {activity.pagination.total} activities</span>
              <div className="flex items-center gap-2">
                <span>Page {activity.pagination.page} of {activity.pagination.totalPages}</span>
                <Button type="button" variant="outline" size="icon-sm" aria-label="Previous security activity page" onClick={() => setActivityPage((current) => Math.max(1, current - 1))} disabled={loadingActivity || activity.pagination.page <= 1}><ChevronLeft /></Button>
                <Button type="button" variant="outline" size="icon-sm" aria-label="Next security activity page" onClick={() => setActivityPage((current) => Math.min(activity.pagination.totalPages, current + 1))} disabled={loadingActivity || activity.pagination.page >= activity.pagination.totalPages}><ChevronRight /></Button>
              </div>
            </div> : null}
          </CardContent>
        </Card>
      </div>
    </div>
  </div>;
}

function SecuritySkeleton() {
  return <div className="space-y-8" aria-label="Loading account security"><div className="space-y-2"><Skeleton className="h-9 w-64" /><Skeleton className="h-5 w-full max-w-2xl" /></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((item) => <Skeleton key={item} className="h-36" />)}</div><div className="grid gap-6 xl:grid-cols-2"><Skeleton className="h-[30rem]" /><Skeleton className="h-[36rem]" /></div></div>;
}
