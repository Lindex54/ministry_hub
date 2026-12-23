"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  CircleUserRound,
  KeyRound,
  MapPin,
  Search,
  ShieldCheck,
  UserCog,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const staffAccounts = [
  { id: 1, name: "Daniel Okello", username: "daniel.okello", role: "System Administrator", branch: "All branches", status: "Active", initials: "DO" },
  { id: 2, name: "Sarah Namukasa", username: "sarah.namukasa", role: "Church Administrator", branch: "All branches", status: "Active", initials: "SN" },
  { id: 3, name: "Moses Kato", username: "moses.kato", role: "Branch Administrator", branch: "Central Campus", status: "Active", initials: "MK" },
  { id: 4, name: "Ruth Nansubuga", username: "ruth.nansubuga", role: "Registration Usher", branch: "Central Campus", status: "Active", initials: "RN" },
  { id: 5, name: "Peter Mugisha", username: "peter.mugisha", role: "Branch Administrator", branch: "Kawempe Branch", status: "Active", initials: "PM" },
  { id: 6, name: "Esther Auma", username: "esther.auma", role: "Registration Usher", branch: "Entebbe Branch", status: "Inactive", initials: "EA" },
];

const roles = [
  {
    title: "System Administrator",
    description: "Complete system configuration and access across every church branch.",
    users: 1,
    permissions: ["All branches", "Manage staff", "System settings", "Audit logs"],
    icon: ShieldCheck,
  },
  {
    title: "Church Administrator",
    description: "Coordinates church-wide people, operations, communication, and reporting.",
    users: 1,
    permissions: ["Church-wide records", "Reports", "Communications", "Branch oversight"],
    icon: UserCog,
  },
  {
    title: "Branch Administrator",
    description: "Manages records and daily activities for one assigned church branch.",
    users: 2,
    permissions: ["Assigned branch", "Members", "Visitors", "Attendance"],
    icon: Building2,
  },
  {
    title: "Registration Usher",
    description: "Registers members and visitors on the ground at an assigned branch.",
    users: 2,
    permissions: ["Assigned branch", "Add members", "Add visitors", "Update contacts"],
    icon: CircleUserRound,
  },
];

const branchAssignments = [
  { branch: "Central Campus", lead: "Moses Kato", officers: ["Ruth Nansubuga"], total: 2 },
  { branch: "Kawempe Branch", lead: "Peter Mugisha", officers: [], total: 1 },
  { branch: "Entebbe Branch", lead: "Not assigned", officers: ["Esther Auma"], total: 1 },
];

export function StaffAccessPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");

  const filteredStaff = useMemo(() => {
    const term = search.trim().toLowerCase();

    return staffAccounts.filter((staff) => {
      const matchesSearch = !term || [staff.name, staff.username, staff.role, staff.branch]
        .some((value) => value.toLowerCase().includes(term));
      const matchesRole = roleFilter === "all" || staff.role === roleFilter;
      const matchesBranch = branchFilter === "all" || staff.branch === branchFilter;
      return matchesSearch && matchesRole && matchesBranch;
    });
  }, [branchFilter, roleFilter, search]);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <PageHeader
        title="Staff & Access"
        description="Organize administrators and branch staff, define their responsibilities, and control where they can work."
        actions={<Button disabled className="disabled:bg-primary disabled:text-primary-foreground disabled:opacity-100" title="Account creation will be enabled with the functionality phase"><UserPlus />Add staff account</Button>}
      />

      <ResponsiveGrid>
        <StatCard title="Staff accounts" value="6" detail="Across all church branches" icon={UsersRound} />
        <StatCard title="Active staff" value="5" detail="Currently permitted to sign in" icon={CheckCircle2} />
        <StatCard title="Access roles" value="4" detail="Defined responsibility levels" icon={KeyRound} />
        <StatCard title="Assigned branches" value="3" detail="Branches with on-ground staff" icon={Building2} />
      </ResponsiveGrid>

      <Tabs defaultValue="staff" className="gap-6">
        <TabsList className="h-auto w-full justify-start overflow-x-auto p-1 sm:w-fit">
          <TabsTrigger value="staff" className="px-4 py-2"><UsersRound />Staff accounts</TabsTrigger>
          <TabsTrigger value="roles" className="px-4 py-2"><ShieldCheck />Roles & permissions</TabsTrigger>
          <TabsTrigger value="branches" className="px-4 py-2"><Building2 />Branch assignments</TabsTrigger>
        </TabsList>

        <TabsContent value="staff">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Staff directory</CardTitle>
              <CardDescription>Administrators and on-ground staff who can access the management workspace.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 pt-5">
              <div className="flex flex-col gap-3 lg:flex-row">
                <div className="relative min-w-0 flex-1 lg:max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" placeholder="Search staff name, username, role..." />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-full lg:w-56"><SelectValue placeholder="All roles" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All roles</SelectItem>
                    {roles.map((role) => <SelectItem key={role.title} value={role.title}>{role.title}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={branchFilter} onValueChange={setBranchFilter}>
                  <SelectTrigger className="w-full lg:w-52"><SelectValue placeholder="All branches" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All branches</SelectItem>
                    <SelectItem value="All branches">Church-wide access</SelectItem>
                    {branchAssignments.map((item) => <SelectItem key={item.branch} value={item.branch}>{item.branch}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="overflow-hidden rounded-xl border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Branch access</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Account</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.map((staff) => (
                      <TableRow key={staff.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-xs font-bold text-primary">{staff.initials}</span>
                            <div>
                              <p className="font-semibold text-foreground">{staff.name}</p>
                              <p className="text-xs text-muted-foreground">@{staff.username}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell><Badge variant="secondary">{staff.role}</Badge></TableCell>
                        <TableCell><span className="flex items-center gap-2"><MapPin className="size-4 text-primary" />{staff.branch}</span></TableCell>
                        <TableCell><StatusBadge status={staff.status} /></TableCell>
                        <TableCell className="text-right"><Button variant="outline" size="sm" disabled>Manage</Button></TableCell>
                      </TableRow>
                    ))}
                    {!filteredStaff.length ? (
                      <TableRow><TableCell colSpan={5} className="h-28 text-center text-muted-foreground">No staff accounts match these filters.</TableCell></TableRow>
                    ) : null}
                  </TableBody>
                </Table>
              </div>
              <p className="text-xs text-muted-foreground">Showing {filteredStaff.length} of {staffAccounts.length} staff accounts</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles">
          <div className="grid gap-5 md:grid-cols-2">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <Card key={role.title} className="overflow-hidden">
                  <CardHeader className="border-b">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
                        <div><CardTitle>{role.title}</CardTitle><CardDescription className="mt-1 leading-5">{role.description}</CardDescription></div>
                      </div>
                      <Badge variant="outline">{role.users} {role.users === 1 ? "account" : "accounts"}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Included access</p>
                    <div className="flex flex-wrap gap-2">{role.permissions.map((permission) => <Badge key={permission} variant="secondary"><CheckCircle2 />{permission}</Badge>)}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="branches">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Branch staff coverage</CardTitle>
              <CardDescription>Review the administrators and registration ushers assigned to each church location.</CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="overflow-hidden rounded-xl border">
                <Table>
                  <TableHeader><TableRow><TableHead>Church branch</TableHead><TableHead>Branch administrator</TableHead><TableHead>Registration ushers</TableHead><TableHead>Total staff</TableHead><TableHead className="text-right">Assignment</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {branchAssignments.map((item) => (
                      <TableRow key={item.branch}>
                        <TableCell><span className="flex items-center gap-3 font-semibold"><span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Building2 className="size-4" /></span>{item.branch}</span></TableCell>
                        <TableCell className={item.lead === "Not assigned" ? "text-amber-500" : ""}>{item.lead}</TableCell>
                        <TableCell>{item.officers.length ? item.officers.join(", ") : <span className="text-muted-foreground">None assigned</span>}</TableCell>
                        <TableCell>{item.total}</TableCell>
                        <TableCell className="text-right"><Button variant="outline" size="sm" disabled>Assign staff</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatusBadge({ status }) {
  const active = status === "Active";
  return <Badge variant="outline" className={active ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500" : "border-muted-foreground/20 bg-muted text-muted-foreground"}><span className={`size-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-muted-foreground"}`} />{status}</Badge>;
}
