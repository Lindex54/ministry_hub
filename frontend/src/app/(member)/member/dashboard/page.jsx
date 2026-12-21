import { MemberDashboard } from "@/features/member-portal/components/MemberDashboard";

export const metadata = {
  title: "My Dashboard | Ministry Hub",
  description: "Personal Ministry Hub dashboard for church members.",
};

export default function Page() {
  return <MemberDashboard />;
}
