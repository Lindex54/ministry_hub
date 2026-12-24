import { DashboardOverview } from "@/features/dashboard/components/DashboardOverview";

export const metadata = {
  title: "System Administrator Dashboard | Ministry Hub",
  description: "Church-wide system and operational overview for Ministry Hub.",
};

export default function DashboardPage() {
  return <DashboardOverview />;
}

