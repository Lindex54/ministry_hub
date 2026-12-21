import { getPool } from "../../config/database.js";

export async function getMemberAttendanceData(memberId) {
  const [records] = await getPool().query(
    `SELECT ar.id, ar.status, ar.category, ao.occurrence_date AS date,
            s.name AS service, b.name AS branch
     FROM attendance_records ar
     INNER JOIN attendance_occurrences ao ON ao.id = ar.occurrence_id
     INNER JOIN services s ON s.id = ao.service_id
     INNER JOIN branches b ON b.id = ao.branch_id
     WHERE ar.person_type = 'member' AND ar.person_id = ?
     ORDER BY ao.occurrence_date DESC, ar.id DESC`,
    [memberId]
  );

  const present = records.filter((record) => record.status === "Present").length;
  const absent = records.filter((record) => record.status === "Absent").length;

  return {
    summary: {
      totalRecorded: records.length,
      present,
      absent,
      attendanceRate: records.length ? Math.round((present / records.length) * 100) : null,
      lastAttended: records.find((record) => record.status === "Present")?.date ?? null,
    },
    records: records.map((record) => ({
      id: String(record.id),
      date: record.date,
      service: record.service,
      branch: record.branch,
      status: record.status,
      category: record.category ?? "",
    })),
  };
}
