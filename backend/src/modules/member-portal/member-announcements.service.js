import { getPool } from "../../config/database.js";
import { AppError } from "../../utils/AppError.js";
import { findMemberById } from "../members/member.model.js";

const ACCESSIBLE_ANNOUNCEMENT_WHERE = `
  a.published_at <= NOW()
  AND (a.expires_at IS NULL OR a.expires_at >= NOW())
  AND (
    a.audience_type = 'General'
    OR (a.audience_type = 'Branch' AND a.branch_id = ?)
    OR (
      a.audience_type = 'Ministry'
      AND EXISTS (
        SELECT 1 FROM member_ministries mm
        WHERE mm.member_id = ? AND mm.ministry_id = a.ministry_id
      )
    )
  )
`;

export async function getMemberAnnouncementsData(memberId) {
  const member = await findMemberById(memberId);
  if (!member) throw AppError.notFound("The member record linked to this account was not found.");

  const [rows] = await getPool().query(
    `SELECT a.id, a.audience_type, a.title, a.message, a.published_at,
            b.name AS branch_name, mi.name AS ministry_name, mar.read_at
     FROM member_announcements a
     LEFT JOIN branches b ON b.id = a.branch_id
     LEFT JOIN ministries mi ON mi.id = a.ministry_id
     LEFT JOIN member_announcement_reads mar
       ON mar.announcement_id = a.id AND mar.member_id = ?
     WHERE ${ACCESSIBLE_ANNOUNCEMENT_WHERE}
     ORDER BY a.published_at DESC, a.id DESC`,
    [memberId, member.branch_id, memberId]
  );

  const announcements = rows.map((row) => ({
    id: String(row.id),
    type: row.audience_type,
    title: row.title,
    message: row.message,
    audience: row.audience_type === "Branch"
      ? row.branch_name ?? "Your branch"
      : row.audience_type === "Ministry"
        ? row.ministry_name ?? "Your ministry"
        : "Entire church",
    publishedAt: row.published_at,
    read: Boolean(row.read_at),
  }));

  return {
    summary: {
      total: announcements.length,
      unread: announcements.filter((item) => !item.read).length,
      branchNotices: announcements.filter((item) => item.type === "Branch").length,
      ministryMessages: announcements.filter((item) => item.type === "Ministry").length,
    },
    preferences: {
      emailEnabled: Boolean(member.email_opt_in),
      smsEnabled: Boolean(member.sms_opt_in),
    },
    announcements,
  };
}

async function findAccessibleAnnouncement(memberId, announcementId) {
  const member = await findMemberById(memberId);
  if (!member) return null;
  const [rows] = await getPool().query(
    `SELECT a.id FROM member_announcements a
     WHERE a.id = ? AND ${ACCESSIBLE_ANNOUNCEMENT_WHERE}`,
    [announcementId, member.branch_id, memberId]
  );
  return rows[0] ?? null;
}

export async function markMemberAnnouncementRead(memberId, announcementId) {
  if (!await findAccessibleAnnouncement(memberId, announcementId)) {
    throw AppError.notFound("Announcement not found.");
  }
  await getPool().query(
    `INSERT INTO member_announcement_reads (announcement_id, member_id)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE read_at = read_at`,
    [announcementId, memberId]
  );
}

export async function updateMemberCommunicationPreferences(memberId, { emailEnabled, smsEnabled }) {
  const [result] = await getPool().query(
    "UPDATE members SET email_opt_in = ?, sms_opt_in = ? WHERE id = ?",
    [emailEnabled, smsEnabled, memberId]
  );
  if (!result.affectedRows) throw AppError.notFound("The member record linked to this account was not found.");
  return { emailEnabled, smsEnabled };
}
