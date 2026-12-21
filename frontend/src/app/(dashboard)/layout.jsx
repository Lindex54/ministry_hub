import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RequireStaff } from "@/providers/RequireStaff";
import { MembersProvider } from "@/features/members/MembersProvider";
import { VisitorsProvider } from "@/features/visitors/VisitorsProvider";
import { OutreachProvider } from "@/features/outreach/OutreachProvider";
import { AttendanceProvider } from "@/features/attendance/AttendanceProvider";
import { EvangelismProvider } from "@/features/evangelism/EvangelismProvider";
import { MinistriesProvider } from "@/features/ministries/MinistriesProvider";

export default function DashboardRouteLayout({ children }) {
  return (
    <RequireStaff>
      <MinistriesProvider>
        <VisitorsProvider>
          <MembersProvider>
            <AttendanceProvider>
              <EvangelismProvider>
                <OutreachProvider>
                  <DashboardLayout>{children}</DashboardLayout>
                </OutreachProvider>
              </EvangelismProvider>
            </AttendanceProvider>
          </MembersProvider>
        </VisitorsProvider>
      </MinistriesProvider>
    </RequireStaff>
  );
}
