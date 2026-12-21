import { getPool } from "../../config/database.js";
import { AppError } from "../../utils/AppError.js";
import { getApiMemberById } from "../members/member.service.js";
import { findMemberById } from "../members/member.model.js";

export async function getMemberDashboardData(memberId) {
  const [member, memberRow] = await Promise.all([
    getApiMemberById(memberId),
    findMemberById(memberId),
  ]);
  if (!member || !memberRow) throw AppError.notFound("The member record linked to this account was not found.");

  const pool = getPool();
  const [[attendanceSummary], [recentAttendance], [upcomingEvents]] = await Promise.all([
    pool.query(
      `SELECT COUNT(*) AS recorded_count,
              COALESCE(SUM(ar.status = 'Present'), 0) AS present_count
       FROM attendance_records ar
       INNER JOIN attendance_occurrences ao ON ao.id = ar.occurrence_id
       WHERE ar.person_type = 'member' AND ar.person_id = ?
         AND ao.occurrence_date >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)`,
      [memberId]
    ),
    pool.query(
      `SELECT ao.occurrence_date AS date, s.name AS service, b.name AS branch, ar.status
       FROM attendance_records ar
       INNER JOIN attendance_occurrences ao ON ao.id = ar.occurrence_id
       INNER JOIN services s ON s.id = ao.service_id
       INNER JOIN branches b ON b.id = ao.branch_id
       WHERE ar.person_type = 'member' AND ar.person_id = ?
       ORDER BY ao.occurrence_date DESC
       LIMIT 5`,
      [memberId]
    ),
    pool.query(
      `SELECT e.id, e.name, e.event_date, e.event_time, e.location,
              b.name AS branch_name,
              EXISTS(
                SELECT 1 FROM event_attendees ea
                WHERE ea.event_id = e.id AND ea.person_type = 'member' AND ea.person_id = ?
              ) AS invited
       FROM events e
       LEFT JOIN branches b ON b.id = e.branch_id
       WHERE e.event_date >= CURDATE()
         AND (e.branch_id IS NULL OR e.branch_id = ?)
       ORDER BY e.event_date ASC
       LIMIT 5`,
      [memberId, memberRow.branch_id]
    ),
  ]);

  const recordedCount = Number(attendanceSummary[0]?.recorded_count ?? 0);
  const presentCount = Number(attendanceSummary[0]?.present_count ?? 0);

  return {
    member: {
      id: member.id,
      name: member.preferredName || `${member.firstName} ${member.lastName}`.trim(),
      firstName: member.preferredName || member.firstName,
      membershipNumber: member.membershipNumber,
      status: member.status,
      branch: member.branch,
      profilePhoto: member.profilePhoto,
      dateJoined: member.dateJoined,
    },
    summary: {
      ministryCount: member.ministries.length,
      upcomingEventCount: upcomingEvents.length,
      attendanceRate: recordedCount ? Math.round((presentCount / recordedCount) * 100) : null,
      attendanceRecorded: recordedCount,
    },
    ministries: member.ministries,
    upcomingEvents: upcomingEvents.map((event) => ({
      id: String(event.id),
      name: event.name,
      date: event.event_date,
      time: event.event_time ?? "",
      location: event.location ?? "",
      branch: event.branch_name ?? "Church-wide",
      invited: Boolean(event.invited),
    })),
    recentAttendance: recentAttendance.map((record) => ({
      date: record.date,
      service: record.service,
      branch: record.branch,
      status: record.status,
    })),
  };
}
