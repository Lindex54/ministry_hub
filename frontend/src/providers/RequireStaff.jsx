"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getPostLoginPath } from "@/lib/auth-routing";
import { useAuth } from "./AuthProvider";

export function RequireStaff({ children }) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const isStaff = isAuthenticated && Boolean(user?.role) && user.role !== "Member";

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) router.replace("/");
    else if (!isStaff) router.replace(getPostLoginPath(user));
  }, [isAuthenticated, isStaff, loading, router, user]);

  if (loading || !isStaff) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  return children;
}
