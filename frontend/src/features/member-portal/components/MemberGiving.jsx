"use client";

import { useEffect, useState } from "react";
import { CircleDollarSign, Download, HandCoins, Landmark, ReceiptText, Target } from "lucide-react";
import { PageHeader, ResponsiveGrid } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

const money = (value) => new Intl.NumberFormat("en-UG", { style: "currency", currency: "UGX", maximumFractionDigits: 0 }).format(value);
const dateText = (value) => new Intl.DateTimeFormat("en-UG", { dateStyle: "medium" }).format(new Date(`${String(value).slice(0, 10)}T12:00:00`));

export function MemberGiving() {
  const [data, setData] = useState(null); const [error, setError] = useState(null);
  useEffect(() => { let active = true; api("/member-giving").then((value) => active && setData(value)).catch((reason) => active && setError(reason)); return () => { active = false; }; }, []);
  function downloadStatement() { const rows = [["Date","Fund","Amount (UGX)","Method","Reference","Receipt","Status"], ...data.transactions.map((t) => [t.date,t.fund,t.amount,t.method,t.reference,t.receiptNumber,t.status])]; const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"','""')}"`).join(",")).join("\n"); const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = "ministry-hub-giving-statement.csv"; link.click(); URL.revokeObjectURL(link.href); }
  if (error) return <Alert variant="destructive"><AlertTitle>Could not load giving history</AlertTitle><AlertDescription>{error.message}</AlertDescription></Alert>;
  if (!data) return <PageSkeleton />;
  return <div className="material-dashboard mx-auto flex w-full max-w-[1600px] flex-col gap-8">
    <PageHeader title="Giving" description="Review giving recorded against your membership account, receipts, and pledge progress." actions={<Button variant="outline" onClick={downloadStatement} disabled={!data.transactions.length}><Download />Download statement</Button>} />
    <ResponsiveGrid><StatCard title="Confirmed giving" value={money(data.summary.totalConfirmed)} detail="All confirmed records" icon={HandCoins} /><StatCard title="This year" value={money(data.summary.thisYear)} detail="Confirmed giving this year" icon={CircleDollarSign} /><StatCard title="Transactions" value={String(data.summary.transactionCount)} detail="Confirmed contributions" icon={ReceiptText} /><StatCard title="Active pledges" value={String(data.summary.activePledges)} detail="Current pledge commitments" icon={Target} /></ResponsiveGrid>
    <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_0.7fr]"><Card><CardHeader><CardTitle>Giving history</CardTitle><CardDescription>Only contributions linked to your membership are shown.</CardDescription></CardHeader><CardContent>{data.transactions.length ? <div className="overflow-x-auto rounded-xl border"><table className="w-full min-w-3xl text-left text-sm"><thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="p-3">Date</th><th className="p-3">Fund</th><th className="p-3">Receipt</th><th className="p-3">Method</th><th className="p-3 text-right">Amount</th><th className="p-3 text-right">Status</th></tr></thead><tbody className="divide-y">{data.transactions.map((t) => <tr key={t.id}><td className="p-3">{dateText(t.date)}</td><td className="p-3 font-medium">{t.fund}</td><td className="p-3 text-muted-foreground">{t.receiptNumber || "—"}</td><td className="p-3 text-muted-foreground">{t.method || "—"}</td><td className="p-3 text-right font-semibold">{money(t.amount)}</td><td className="p-3 text-right"><Badge variant={t.status === "Confirmed" ? "default" : "outline"}>{t.status}</Badge></td></tr>)}</tbody></table></div> : <Empty icon={ReceiptText} text="No giving records are linked to your account yet." />}</CardContent></Card>
      <div className="space-y-6"><Card><CardHeader><CardTitle>My pledges</CardTitle><CardDescription>Progress on your recorded commitments.</CardDescription></CardHeader><CardContent>{data.pledges.length ? <div className="space-y-4">{data.pledges.map((p) => { const progress = p.amount ? Math.min(100, Math.round((p.paid / p.amount) * 100)) : 0; return <div key={p.id} className="rounded-xl border p-4"><div className="flex justify-between gap-2"><p className="font-medium">{p.fund}</p><Badge variant="outline">{p.status}</Badge></div><p className="mt-2 text-sm text-muted-foreground">{money(p.paid)} of {money(p.amount)}</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} /></div><p className="mt-2 text-right text-xs text-muted-foreground">{progress}%</p></div>; })}</div> : <Empty icon={Target} text="No pledges are recorded." />}</CardContent></Card><Card><CardHeader><CardTitle>Giving by fund</CardTitle></CardHeader><CardContent>{data.funds.length ? <div className="space-y-3">{data.funds.map((fund) => <div key={fund.name} className="flex justify-between gap-4 border-b pb-3 last:border-0 last:pb-0"><span className="flex items-center gap-2 text-sm"><Landmark className="size-4 text-primary" />{fund.name}</span><span className="font-semibold">{money(fund.total)}</span></div>)}</div> : <p className="text-sm text-muted-foreground">No confirmed giving by fund.</p>}</CardContent></Card></div>
    </div>
  </div>;
}
function Empty({ icon: Icon, text }) { return <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-center text-muted-foreground"><Icon className="size-8" /><p className="text-sm">{text}</p></div>; }
function PageSkeleton() { return <div className="space-y-8"><Skeleton className="h-16 w-2/3" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((i) => <Skeleton key={i} className="h-36" />)}</div><Skeleton className="h-96" /></div>; }
