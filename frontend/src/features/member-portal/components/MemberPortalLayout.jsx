import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { MemberSidebar } from "./MemberSidebar";

export function MemberPortalLayout({ children }) {
  return (
    <DashboardLayout
      sidebar={<MemberSidebar />}
      headerProps={{
        breadcrumbRoot: "Member Portal",
        notifications: [],
        profileHref: "/member/profile",
        signOutHref: "/",
      }}
    >
      {children}
    </DashboardLayout>
  );
}
