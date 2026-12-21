import { MemberAnnouncements } from "@/features/member-portal/components/MemberAnnouncements";

export const metadata = {
  title: "Announcements | Ministry Hub",
  description: "Church, branch, and ministry announcements for members.",
};

export default function Page() {
  return <MemberAnnouncements />;
}
