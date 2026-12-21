import { getPool } from "../../config/database.js";

function toRequest(row) {
  return {
    id: String(row.id), type: row.request_type, message: row.message,
    visibility: row.visibility, preferredContact: row.preferred_contact ?? "",
    preferredDate: row.preferred_date ?? "", status: row.status,
    createdAt: row.created_at, updatedAt: row.updated_at,
  };
}

export async function getMemberCareRequests(memberId) {
  const [rows] = await getPool().query(
    `SELECT id, request_type, message, visibility, preferred_contact, preferred_date,
            status, created_at, updated_at
     FROM member_care_requests WHERE member_id = ? ORDER BY created_at DESC`,
    [memberId]
  );
  return {
    summary: {
      total: rows.length,
      open: rows.filter((row) => !["Completed", "Closed"].includes(row.status)).length,
      prayer: rows.filter((row) => row.request_type === "Prayer").length,
      pastoral: rows.filter((row) => row.request_type !== "Prayer").length,
    },
    requests: rows.map(toRequest),
  };
}

export async function createMemberCareRequest(memberId, values) {
  const visibility = values.type === "Prayer" ? values.visibility : "Private";
  const [result] = await getPool().query(
    `INSERT INTO member_care_requests
       (member_id, request_type, message, visibility, preferred_contact, preferred_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [memberId, values.type, values.message, visibility, values.preferredContact || null, values.preferredDate || null]
  );
  const [rows] = await getPool().query(
    `SELECT id, request_type, message, visibility, preferred_contact, preferred_date,
            status, created_at, updated_at
     FROM member_care_requests WHERE id = ? AND member_id = ?`,
    [result.insertId, memberId]
  );
  return toRequest(rows[0]);
}
