"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getPostLoginPath } from "@/lib/auth-routing";
import { useAuth } from "./AuthProvider";

export function RequireMember({ children }) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const isLinkedMember = user?.role === "Member" && Boolean(user?.memberId);

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) router.replace("/");
    else if (!isLinkedMember) router.replace(getPostLoginPath(user));
  }, [isAuthenticated, isLinkedMember, loading, router, user]);

  if (loading || !isAuthenticated || !isLinkedMember) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  return children;
}
