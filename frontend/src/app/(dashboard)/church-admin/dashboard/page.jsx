import { ChurchAdministratorDashboard } from "@/features/church-admin/components/ChurchAdministratorDashboard";

export const metadata = {
  title: "Church Administrator Dashboard | Ministry Hub",
  description: "Church-wide operational overview for Ministry Hub administrators.",
};

export default function Page() {
  return <ChurchAdministratorDashboard />;
}
