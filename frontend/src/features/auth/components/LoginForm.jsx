"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Church, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getPostLoginPath } from "@/lib/auth-routing";
import { useAuth } from "@/providers/AuthProvider";

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your username or email."),
  password: z.string().min(1, "Enter your password."),
  rememberMe: z.boolean().optional(),
});

export function LoginForm() {
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, user, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "", rememberMe: false },
  });

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace(getPostLoginPath(user));
    }
  }, [isAuthenticated, loading, router, user]);

  async function onSubmit(values) {
    setSubmitting(true);
    try {
      const signedInUser = await login(values.identifier, values.password);
      toast.success("Signed in.");
      router.replace(getPostLoginPath(signedInUser));
    } catch (error) {
      const message = error.status >= 500
        ? "The sign-in service had a temporary problem. Please try again."
        : error.message ?? "Could not sign in.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/30">
          <Church className="size-6" />
        </span>
        <div>
          <h1 className="text-xl font-semibold text-sidebar-foreground">Welcome back</h1>
          <p className="mt-1 text-sm text-sidebar-foreground/60">Sign in to continue to your workspace.</p>
        </div>
      </div>

      <Card className="border-sidebar-border bg-card/95 shadow-2xl shadow-black/20 backdrop-blur">
        <CardContent>
          <form className="flex flex-col gap-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <Field data-invalid={!!form.formState.errors.identifier}>
              <FieldLabel htmlFor="login-identifier">Username or email</FieldLabel>
              <Input
                id="login-identifier"
                autoComplete="username"
                placeholder="your.username"
                aria-invalid={!!form.formState.errors.identifier}
                {...form.register("identifier")}
              />
              {form.formState.errors.identifier ? <FieldError errors={[form.formState.errors.identifier]} /> : null}
            </Field>

            <Field data-invalid={!!form.formState.errors.password}>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={!!form.formState.errors.password}
                  className="pr-9"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute inset-y-0 right-0 flex cursor-pointer items-center rounded-r-md px-3 text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {form.formState.errors.password ? <FieldError errors={[form.formState.errors.password]} /> : null}
            </Field>

            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox
                checked={form.watch("rememberMe")}
                onCheckedChange={(checked) => form.setValue("rememberMe", Boolean(checked))}
              />
              Keep me signed in
            </label>

            <Button
              type="submit"
              size="lg"
              disabled={submitting || loading || isAuthenticated}
              className="bg-gradient-to-r from-sidebar-primary to-accent text-primary-foreground hover:opacity-90"
            >
              {submitting ? <Loader2 className="animate-spin" /> : null}
              Sign in
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
