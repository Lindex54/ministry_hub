"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CalendarDays, Church, HeartHandshake, Loader2, Mail, MapPin, Network,
  Phone, Save, ShieldCheck, UserRound, UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
import { UgandaLocationFields } from "@/components/shared/UgandaLocationFields";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";
import { MemberStatusBadge } from "@/features/members/components/MemberStatusBadge";
import { api } from "@/lib/api";

const profileSchema = z.object({
  preferredName: z.string().trim().max(255),
  primaryPhone: z.string().trim().min(1, "Primary phone number is required.").max(50),
  alternativePhone: z.string().trim().max(50),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address.")]),
  address: z.string().trim().max(500),
  districtId: z.string(),
  countyId: z.string(),
  subCountyId: z.string(),
  parishId: z.string(),
  villageId: z.string(),
  emergencyName: z.string().trim().max(255),
  emergencyRelationship: z.string().trim().max(255),
  emergencyPhone: z.string().trim().max(50),
});

const emptyForm = {
  preferredName: "", primaryPhone: "", alternativePhone: "", email: "", address: "",
  districtId: "", countyId: "", subCountyId: "", parishId: "", villageId: "",
  emergencyName: "", emergencyRelationship: "", emergencyPhone: "",
};

function formValues(member) {
  return {
    preferredName: member.preferredName || "",
    primaryPhone: member.primaryPhone || "",
    alternativePhone: member.alternativePhone || "",
    email: member.email || "",
    address: member.address || "",
    districtId: member.location?.districtId || "",
    countyId: member.location?.countyId || "",
    subCountyId: member.location?.subCountyId || "",
    parishId: member.location?.parishId || "",
    villageId: member.location?.villageId || "",
    emergencyName: member.emergencyName || "",
    emergencyRelationship: member.emergencyRelationship || "",
    emergencyPhone: member.emergencyPhone || "",
  };
}

function formatDate(value) {
  if (!value) return "Not provided";
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "long" }).format(new Date(`${String(value).slice(0, 10)}T12:00:00`));
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3 py-2">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Icon className="size-4" /></span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="break-words text-sm font-medium">{value || "Not provided"}</p>
      </div>
    </div>
  );
}

function TextField({ form, name, label, type = "text" }) {
  const error = form.formState.errors[name];
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={`member-profile-${name}`}>{label}</FieldLabel>
      <Input id={`member-profile-${name}`} type={type} {...form.register(name)} />
      {error ? <FieldError errors={[error]} /> : null}
    </Field>
  );
}

export function MemberProfile() {
  const [member, setMember] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const form = useForm({ resolver: zodResolver(profileSchema), defaultValues: emptyForm });

  useEffect(() => {
    let cancelled = false;
    api("/member-profile")
      .then((data) => {
        if (cancelled) return;
        setMember(data);
        form.reset(formValues(data));
      })
      .catch((requestError) => { if (!cancelled) setError(requestError); });
    return () => { cancelled = true; };
  }, [form]);

  async function saveProfile(values) {
    setSaving(true);
    try {
      const updated = await api.patch("/member-profile", values);
      setMember(updated);
      form.reset(formValues(updated));
      toast.success("Your member profile has been updated.");
    } catch (requestError) {
      toast.error(requestError.message || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return <Alert variant="destructive" className="mx-auto max-w-3xl"><AlertTitle>Could not load your profile</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  }
  if (!member) return <MemberProfileSkeleton />;

  const displayName = member.preferredName
    ? `${member.preferredName} ${member.lastName}`
    : `${member.firstName} ${member.lastName}`;
  const locationName = [
    member.location?.villageName, member.location?.parishName, member.location?.subCountyName,
    member.location?.countyName, member.location?.districtName || member.district,
  ].filter(Boolean).join(", ");

  return (
    <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader
        title="My profile"
        description="Review your church information and keep your contact details up to date."
        actions={<><Badge variant="outline">{member.membershipNumber}</Badge><MemberStatusBadge status={member.status} /></>}
      />

      <Card className="overflow-hidden">
        <div className="h-24 bg-[linear-gradient(110deg,var(--primary),var(--accent))] opacity-90" />
        <CardContent className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end">
          <MemberAvatar member={member} className="size-24 border-4 border-card text-2xl ring-0" />
          <div className="pb-1">
            <h2 className="text-2xl font-bold">{displayName}</h2>
            <p className="text-sm text-muted-foreground">{member.branch || "Branch not assigned"}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Personal information</CardTitle><CardDescription>Identity details maintained in your church membership record.</CardDescription></CardHeader>
            <CardContent className="grid gap-x-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <Detail icon={UserRound} label="Full legal name" value={`${member.firstName} ${member.lastName}`} />
              <Detail icon={UsersRound} label="Gender" value={member.gender} />
              <Detail icon={CalendarDays} label="Date of birth" value={formatDate(member.dateOfBirth)} />
              <Detail icon={MapPin} label="Location" value={locationName} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Church information</CardTitle><CardDescription>These details are managed by your church administration.</CardDescription></CardHeader>
            <CardContent className="grid gap-x-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <Detail icon={ShieldCheck} label="Membership number" value={member.membershipNumber} />
              <Detail icon={Church} label="Home branch" value={member.branch} />
              <Detail icon={CalendarDays} label="Date joined" value={formatDate(member.dateJoined)} />
              <Detail icon={ShieldCheck} label="Membership status" value={member.status} />
              <div className="py-2 sm:col-span-2 xl:col-span-1 2xl:col-span-2">
                <p className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground"><Network className="size-4" />My ministries</p>
                <div className="flex flex-wrap gap-2">{member.ministries.length ? member.ministries.map((ministry) => <Badge key={ministry} variant="secondary">{ministry}</Badge>) : <span className="text-sm font-medium">None assigned</span>}</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <form className="space-y-6" onSubmit={form.handleSubmit(saveProfile)} noValidate>
          <Card>
            <CardHeader><CardTitle>Contact details</CardTitle><CardDescription>You can safely update these details yourself.</CardDescription></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <TextField form={form} name="preferredName" label="Preferred name" />
              <TextField form={form} name="primaryPhone" label="Primary phone" type="tel" />
              <TextField form={form} name="alternativePhone" label="Alternative phone" type="tel" />
              <TextField form={form} name="email" label="Contact email" type="email" />
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="member-profile-address">Address</FieldLabel>
                <Textarea id="member-profile-address" rows={3} {...form.register("address")} />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Home location</CardTitle><CardDescription>Select as much of your Uganda location as you know.</CardDescription></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <UgandaLocationFields control={form.control} watch={form.watch} setValue={form.setValue} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><HeartHandshake className="size-5 text-primary" />Emergency contact</CardTitle><CardDescription>Who should the church contact when necessary?</CardDescription></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <TextField form={form} name="emergencyName" label="Contact name" />
              <TextField form={form} name="emergencyRelationship" label="Relationship" />
              <TextField form={form} name="emergencyPhone" label="Phone number" type="tel" />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving || !form.formState.isDirty}>
              {saving ? <Loader2 className="animate-spin" /> : <Save />}
              Save profile changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MemberProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-8" aria-label="Loading member profile">
      <div className="space-y-2"><Skeleton className="h-9 w-48" /><Skeleton className="h-5 w-full max-w-xl" /></div>
      <Skeleton className="h-48 rounded-xl" />
      <div className="grid gap-6 xl:grid-cols-2"><Skeleton className="h-96 rounded-xl" /><Skeleton className="h-[36rem] rounded-xl" /></div>
    </div>
  );
}
