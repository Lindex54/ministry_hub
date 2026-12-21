import { getPool } from "../../config/database.js";
import { AppError } from "../../utils/AppError.js";

function toAssignment(row) {
  return {
    id: String(row.id),
    role: row.role_title,
    date: row.assignment_date,
    startTime: row.start_time ?? "",
    endTime: row.end_time ?? "",
    location: row.location ?? "",
    instructions: row.instructions ?? "",
    status: row.status,
    responseNote: row.response_note ?? "",
    replacementReason: row.replacement_reason ?? "",
    ministry: row.ministry_name ?? "General service",
    branch: row.branch_name ?? "Church-wide",
  };
}

async function findMemberAssignment(connection, memberId, assignmentId, { lock = false } = {}) {
  const [rows] = await connection.query(
    `SELECT va.*, mi.name AS ministry_name, b.name AS branch_name
     FROM volunteer_assignments va
     LEFT JOIN ministries mi ON mi.id = va.ministry_id
     LEFT JOIN branches b ON b.id = va.branch_id
     WHERE va.id = ? AND va.member_id = ?${lock ? " FOR UPDATE" : ""}`,
    [assignmentId, memberId]
  );
  return rows[0] ?? null;
}

export async function getMemberVolunteerSchedule(memberId) {
  const pool = getPool();
  const [[assignments], [notifications]] = await Promise.all([
    pool.query(
      `SELECT va.*, mi.name AS ministry_name, b.name AS branch_name
       FROM volunteer_assignments va
       LEFT JOIN ministries mi ON mi.id = va.ministry_id
       LEFT JOIN branches b ON b.id = va.branch_id
       WHERE va.member_id = ? AND va.assignment_date >= CURDATE()
         AND va.status NOT IN ('Completed', 'Cancelled')
       ORDER BY va.assignment_date ASC, va.start_time ASC, va.id ASC`,
      [memberId]
    ),
    pool.query(
      `SELECT id, assignment_id, title, message, read_at, created_at
       FROM volunteer_schedule_notifications
       WHERE member_id = ?
       ORDER BY created_at DESC
       LIMIT 30`,
      [memberId]
    ),
  ]);

  return {
    summary: {
      upcoming: assignments.length,
      pending: assignments.filter((assignment) => assignment.status === "Pending").length,
      accepted: assignments.filter((assignment) => assignment.status === "Accepted").length,
      replacementRequested: assignments.filter((assignment) => assignment.status === "Replacement Requested").length,
      unreadNotifications: notifications.filter((notification) => !notification.read_at).length,
    },
    assignments: assignments.map(toAssignment),
    notifications: notifications.map((notification) => ({
      id: String(notification.id),
      assignmentId: notification.assignment_id ? String(notification.assignment_id) : "",
      title: notification.title,
      message: notification.message,
      read: Boolean(notification.read_at),
      createdAt: notification.created_at,
    })),
  };
}

export async function respondToMemberVolunteerAssignment(memberId, assignmentId, { response, note }) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const assignment = await findMemberAssignment(connection, memberId, assignmentId, { lock: true });
    if (!assignment) throw AppError.notFound("Volunteer assignment not found.");
    if (String(assignment.assignment_date) < new Date().toISOString().slice(0, 10)) {
      throw AppError.conflict("Past assignments can no longer be changed.");
    }
    if (assignment.status !== "Pending") {
      throw AppError.conflict("This assignment has already received a response.");
    }

    await connection.query(
      `UPDATE volunteer_assignments
       SET status = ?, response_note = ?, responded_at = NOW()
       WHERE id = ? AND member_id = ?`,
      [response, note || null, assignmentId, memberId]
    );
    await connection.commit();
    return toAssignment(await findMemberAssignment(getPool(), memberId, assignmentId));
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function requestMemberVolunteerReplacement(memberId, assignmentId, reason) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const assignment = await findMemberAssignment(connection, memberId, assignmentId, { lock: true });
    if (!assignment) throw AppError.notFound("Volunteer assignment not found.");
    if (String(assignment.assignment_date) < new Date().toISOString().slice(0, 10)) {
      throw AppError.conflict("A replacement cannot be requested for a past assignment.");
    }
    if (assignment.status !== "Accepted") {
      throw AppError.conflict("Accept the assignment before requesting a replacement.");
    }

    await connection.query(
      `UPDATE volunteer_assignments
       SET status = 'Replacement Requested', replacement_reason = ?, replacement_requested_at = NOW()
       WHERE id = ? AND member_id = ?`,
      [reason, assignmentId, memberId]
    );
    await connection.commit();
    return toAssignment(await findMemberAssignment(getPool(), memberId, assignmentId));
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function markMemberVolunteerNotificationRead(memberId, notificationId) {
  const [result] = await getPool().query(
    `UPDATE volunteer_schedule_notifications
     SET read_at = COALESCE(read_at, NOW())
     WHERE id = ? AND member_id = ?`,
    [notificationId, memberId]
  );
  if (!result.affectedRows) throw AppError.notFound("Schedule notification not found.");
}
