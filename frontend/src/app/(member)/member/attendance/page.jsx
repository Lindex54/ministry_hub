import { MemberAttendance } from "@/features/member-portal/components/MemberAttendance";

export const metadata = {
  title: "Attendance History | Ministry Hub",
  description: "Review your recorded church service attendance.",
};

export default function Page() {
  return <MemberAttendance />;
}
