import { Church, HeartHandshake, ShieldCheck, UsersRound } from "lucide-react";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata = {
  title: "Sign in | Ministry Hub",
  description: "Sign in to Ministry Hub to manage your church community.",
};

export default function HomePage() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-sidebar">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,color-mix(in_srgb,var(--sidebar-primary)_24%,transparent),transparent_34%),radial-gradient(circle_at_85%_85%,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_32%)]"
      />

      <div className="relative mx-auto grid min-h-dvh w-full max-w-7xl lg:grid-cols-[1.15fr_0.85fr]">
        <section className="hidden flex-col justify-between border-r border-sidebar-border/70 px-12 py-10 lg:flex xl:px-16 xl:py-14">
          <div className="flex items-center gap-3 text-sidebar-foreground">
            <span className="flex size-10 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/25">
              <Church className="size-5" />
            </span>
            <div>
              <p className="font-semibold tracking-tight">Ministry Hub</p>
              <p className="text-xs text-sidebar-foreground/60">Church management platform</p>
            </div>
          </div>

          <div className="max-w-xl space-y-8">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sidebar-primary">Serve with clarity</p>
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-sidebar-foreground xl:text-5xl">
                One place to care for your church community.
              </h1>
              <p className="max-w-lg text-base leading-7 text-sidebar-foreground/65">
                Keep members, visitors, ministries, attendance, follow-ups, and communications connected in one secure workspace.
              </p>
            </div>

            <div className="grid max-w-lg grid-cols-3 gap-3">
              <Feature icon={UsersRound} label="People" />
              <Feature icon={HeartHandshake} label="Follow-ups" />
              <Feature icon={ShieldCheck} label="Secure access" />
            </div>
          </div>

          <p className="text-xs text-sidebar-foreground/45">Built to support every ministry team and church branch.</p>
        </section>

        <section className="flex min-h-dvh items-center justify-center px-4 py-10 sm:px-8 lg:px-12">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center justify-center gap-3 text-sidebar-foreground lg:hidden">
              <span className="flex size-10 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
                <Church className="size-5" />
              </span>
              <div>
                <p className="font-semibold">Ministry Hub</p>
                <p className="text-xs text-sidebar-foreground/60">Church management platform</p>
              </div>
            </div>
            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}

function Feature({ icon: Icon, label }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/45 p-4 text-sidebar-foreground/80 backdrop-blur-sm">
      <Icon className="size-5 text-sidebar-primary" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

