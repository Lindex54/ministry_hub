import { getPool } from "../../config/database.js";

export async function getMemberMinistriesData(memberId) {
  const [rows] = await getPool().query(
    `SELECT mi.id, mi.name, mi.description, mi.status, mi.date_established,
            mi.leader_type, mi.leader_id, mi.assistant_leader_type, mi.assistant_leader_id,
            CASE
              WHEN mi.leader_type = 'member' THEN CONCAT(lm.first_name, ' ', lm.last_name)
              WHEN mi.leader_type = 'staff' THEN ls.name
              ELSE NULL
            END AS leader_name,
            CASE
              WHEN mi.assistant_leader_type = 'member' THEN CONCAT(am.first_name, ' ', am.last_name)
              WHEN mi.assistant_leader_type = 'staff' THEN ast.name
              ELSE NULL
            END AS assistant_leader_name,
            (SELECT COUNT(*) FROM member_ministries team WHERE team.ministry_id = mi.id) AS member_count,
            (SELECT GROUP_CONCAT(b.name ORDER BY b.name SEPARATOR '||')
             FROM ministry_branches mb
             INNER JOIN branches b ON b.id = mb.branch_id
             WHERE mb.ministry_id = mi.id) AS branch_names
     FROM member_ministries own
     INNER JOIN ministries mi ON mi.id = own.ministry_id
     LEFT JOIN members lm ON mi.leader_type = 'member' AND lm.id = mi.leader_id
     LEFT JOIN staff ls ON mi.leader_type = 'staff' AND ls.id = mi.leader_id
     LEFT JOIN members am ON mi.assistant_leader_type = 'member' AND am.id = mi.assistant_leader_id
     LEFT JOIN staff ast ON mi.assistant_leader_type = 'staff' AND ast.id = mi.assistant_leader_id
     WHERE own.member_id = ?
     ORDER BY mi.status = 'Active' DESC, mi.name ASC`,
    [memberId]
  );

  const ministries = rows.map((row) => ({
    id: String(row.id),
    name: row.name,
    description: row.description ?? "",
    status: row.status,
    dateEstablished: row.date_established ?? "",
    leader: row.leader_name ?? "",
    assistantLeader: row.assistant_leader_name ?? "",
    memberCount: Number(row.member_count ?? 0),
    branches: row.branch_names ? row.branch_names.split("||") : [],
    role: row.leader_type === "member" && Number(row.leader_id) === Number(memberId)
      ? "Leader"
      : row.assistant_leader_type === "member" && Number(row.assistant_leader_id) === Number(memberId)
        ? "Assistant leader"
        : "Member",
  }));

  return {
    summary: {
      total: ministries.length,
      active: ministries.filter((ministry) => ministry.status === "Active").length,
      leadershipRoles: ministries.filter((ministry) => ministry.role !== "Member").length,
      operatingBranches: new Set(ministries.flatMap((ministry) => ministry.branches)).size,
    },
    ministries,
  };
}
