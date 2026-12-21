import { MemberPortalLayout } from "@/features/member-portal/components/MemberPortalLayout";
import { RequireMember } from "@/providers/RequireMember";

export default function Layout({ children }) {
  return (
    <RequireMember>
      <MemberPortalLayout>{children}</MemberPortalLayout>
    </RequireMember>
  );
}
