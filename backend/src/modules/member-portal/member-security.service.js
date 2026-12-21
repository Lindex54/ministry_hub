import { getPool } from "../../config/database.js";
import { AppError } from "../../utils/AppError.js";

const accountMatch = `(al.user_id = ? OR (al.user_id IS NULL AND (
  al.actor_username = ? OR al.actor_name = ? OR al.actor_name = ?
)))`;
const ACTIVITY_PAGE_SIZE = 4;

export async function getMemberSecurityData(userId, page = 1) {
  const pool = getPool();
  const [[account]] = await pool.query(
    `SELECT u.id, u.name, u.username, u.email, u.status, u.last_login_at, u.created_at,
      r.name AS role_name
     FROM users u
     LEFT JOIN roles r ON r.id = u.role_id
     WHERE u.id = ? AND u.member_id IS NOT NULL`,
    [userId]
  );

  if (!account) throw AppError.notFound("Member account not found.");

  const matchParams = [account.id, account.username, account.username, account.email];
  const [[summary]] = await pool.query(
    `SELECT
      SUM(al.action = 'Login' AND al.outcome = 'Success') AS successful_logins,
      SUM(al.action = 'Login' AND al.outcome = 'Failed') AS failed_logins,
      COUNT(DISTINCT CASE WHEN al.action = 'Login' THEN al.ip_address END) AS distinct_ips,
      MAX(CASE WHEN al.path = '/api/auth/change-password' AND al.outcome = 'Success' THEN al.created_at END) AS password_changed_at
     FROM audit_logs al
     WHERE ${accountMatch}`,
    matchParams
  );

  const activityFilter = `${accountMatch}
    AND (al.action IN ('Login', 'Logout', 'Password change')
      OR al.path = '/api/auth/change-password')`;
  const [[{ activity_total = 0 }]] = await pool.query(
    `SELECT COUNT(*) AS activity_total FROM audit_logs al WHERE ${activityFilter}`,
    matchParams
  );
  const activityTotal = Number(activity_total);
  const totalPages = Math.max(1, Math.ceil(activityTotal / ACTIVITY_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, Number.parseInt(page, 10) || 1), totalPages);

  const [activity] = await pool.query(
    `SELECT al.id, al.action, al.path, al.outcome, al.status_code,
      al.ip_address, al.user_agent, al.created_at
     FROM audit_logs al
     WHERE ${activityFilter}
     ORDER BY al.created_at DESC, al.id DESC
     LIMIT ? OFFSET ?`,
    [...matchParams, ACTIVITY_PAGE_SIZE, (currentPage - 1) * ACTIVITY_PAGE_SIZE]
  );

  return {
    account: {
      id: String(account.id),
      name: account.name,
      username: account.username ?? "",
      email: account.email,
      role: account.role_name ?? "Member",
      status: account.status,
      createdAt: account.created_at,
      lastLoginAt: account.last_login_at,
      passwordChangedAt: summary.password_changed_at,
    },
    summary: {
      successfulLogins: Number(summary.successful_logins ?? 0),
      failedLogins: Number(summary.failed_logins ?? 0),
      distinctIps: Number(summary.distinct_ips ?? 0),
    },
    activity: {
      data: activity.map((entry) => ({
        id: String(entry.id),
        type: entry.path === "/api/auth/change-password" ? "Password change" : entry.action,
        outcome: entry.outcome,
        statusCode: Number(entry.status_code),
        ipAddress: entry.ip_address ?? "",
        userAgent: entry.user_agent ?? "",
        createdAt: entry.created_at,
      })),
      pagination: {
        page: currentPage,
        pageSize: ACTIVITY_PAGE_SIZE,
        total: activityTotal,
        totalPages,
      },
    },
  };
}
