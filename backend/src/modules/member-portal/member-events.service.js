import { getPool } from "../../config/database.js";
import { AppError } from "../../utils/AppError.js";
import { findMemberById } from "../members/member.model.js";

async function getMemberAndEvent(memberId, eventId) {
  const member = await findMemberById(memberId);
  if (!member) throw AppError.notFound("Member record not found.");
  const [rows] = await getPool().query(
    "SELECT * FROM events WHERE id = ? AND (branch_id IS NULL OR branch_id = ?)",
    [eventId, member.branch_id]
  );
  if (!rows[0]) throw AppError.notFound("Event not found.");
  return rows[0];
}

export async function getMemberEventsData(memberId) {
  const member = await findMemberById(memberId);
  if (!member) throw AppError.notFound("Member record not found.");
  const [rows] = await getPool().query(
    `SELECT e.id, e.name, e.event_date, e.event_time, e.location,
            b.name AS branch_name, ea.rsvp_status, ea.attendance_confirmation,
            COALESCE(ea.reminder_enabled, TRUE) AS reminder_enabled
     FROM events e
     LEFT JOIN branches b ON b.id = e.branch_id
     LEFT JOIN event_attendees ea
       ON ea.event_id = e.id AND ea.person_type = 'member' AND ea.person_id = ?
     WHERE e.event_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       AND (e.branch_id IS NULL OR e.branch_id = ?)
     ORDER BY e.event_date ASC, e.event_time ASC`,
    [memberId, member.branch_id]
  );
  const events = rows.map((row) => ({
    id: String(row.id), name: row.name, date: row.event_date, time: row.event_time ?? "",
    location: row.location ?? "", branch: row.branch_name ?? "Church-wide",
    rsvpStatus: row.rsvp_status ?? "Not registered",
    attendanceStatus: row.attendance_confirmation ?? "Not confirmed",
    reminderEnabled: Boolean(row.reminder_enabled),
  }));
  const upcoming = events.filter((event) => String(event.date) >= new Date().toISOString().slice(0, 10));
  return {
    summary: {
      upcoming: upcoming.length,
      registered: upcoming.filter((event) => event.rsvpStatus === "Registered").length,
      churchWide: upcoming.filter((event) => event.branch === "Church-wide").length,
      reminders: upcoming.filter((event) => event.rsvpStatus === "Registered" && event.reminderEnabled).length,
    },
    events,
  };
}

async function upsertAttendance(memberId, eventId, columns) {
  await getMemberAndEvent(memberId, eventId);
  const keys = Object.keys(columns);
  const updates = keys.map((key) => `${key} = VALUES(${key})`).join(", ");
  await getPool().query(
    `INSERT INTO event_attendees (event_id, person_type, person_id, ${keys.join(", ")}, responded_at)
     VALUES (?, 'member', ?, ${keys.map(() => "?").join(", ")}, NOW())
     ON DUPLICATE KEY UPDATE ${updates}, responded_at = NOW()`,
    [eventId, memberId, ...keys.map((key) => columns[key])]
  );
  return getMemberEventsData(memberId);
}

export function updateMemberEventRsvp(memberId, eventId, status) {
  return upsertAttendance(memberId, eventId, { rsvp_status: status });
}

export function updateMemberEventAttendance(memberId, eventId, status) {
  return upsertAttendance(memberId, eventId, { attendance_confirmation: status });
}

export function updateMemberEventReminder(memberId, eventId, enabled) {
  return upsertAttendance(memberId, eventId, { reminder_enabled: enabled });
}
