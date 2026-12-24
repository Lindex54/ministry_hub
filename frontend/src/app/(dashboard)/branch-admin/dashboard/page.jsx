import { BranchAdministratorDashboard } from "@/features/branch-admin/components/BranchAdministratorDashboard";

export const metadata = {
  title: "Branch Administrator Dashboard | Ministry Hub",
  description: "Branch-level people and operations overview for Ministry Hub administrators.",
};

export default function Page() {
  return <BranchAdministratorDashboard />;
}
