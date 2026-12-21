import crypto from "crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../../utils/AppError.js";
import {
  listUsers, findUserById, findUserByUsername, findUserByEmail, findUserByMemberId,
  createUser, updateUser, deleteUser,
} from "./user.model.js";
import { findRoleById } from "./role.model.js";
import { findMemberById } from "../members/member.model.js";

function toApiUser(row, role) {
  return {
    id: String(row.id),
    name: row.name,
    username: row.username ?? "",
    email: row.email,
    roleId: row.role_id ? String(row.role_id) : "",
    role: role?.name ?? "",
    memberId: row.member_id ? String(row.member_id) : "",
    status: row.status,
    lastLoginAt: row.last_login_at ?? "",
  };
}

async function withRole(row) {
  const role = row.role_id ? await findRoleById(row.role_id) : null;
  return toApiUser(row, role);
}

function generatePassword() {
  return crypto.randomBytes(9).toString("base64url");
}

export async function listApiUsers() {
  const rows = await listUsers();
  return Promise.all(rows.map(withRole));
}

export async function getApiUserById(id) {
  const row = await findUserById(id);
  return row ? withRole(row) : null;
}

async function validateMemberLink(memberId, role, currentUserId = null) {
  if (role?.name === "Member" && !memberId) {
    throw AppError.badRequest("Choose the church member this account belongs to.");
  }
  if (!memberId) return null;
  if (!await findMemberById(memberId)) throw AppError.badRequest("The selected member record does not exist.");
  const linkedUser = await findUserByMemberId(memberId);
  if (linkedUser && String(linkedUser.id) !== String(currentUserId)) {
    throw AppError.conflict("That member already has a login account.");
  }
  return memberId;
}

export async function createApiUser({ name, username, email, roleId, memberId, password }) {
  if (await findUserByUsername(username)) throw AppError.badRequest("That username is already taken.");
  if (await findUserByEmail(email)) throw AppError.badRequest("That email is already in use.");

  const role = roleId ? await findRoleById(roleId) : null;
  if (roleId && !role) throw AppError.badRequest("The selected role does not exist.");
  const linkedMemberId = await validateMemberLink(memberId || null, role);
  const temporaryPassword = password ? password : generatePassword();
  const passwordHash = await bcrypt.hash(temporaryPassword, 12);

  const created = await createUser({
    name,
    username,
    email,
    password_hash: passwordHash,
    role_id: roleId || null,
    member_id: linkedMemberId,
    status: "Active",
  });

  return { user: await withRole(created), temporaryPassword };
}

export async function updateApiUser(id, { name, username, email, roleId, memberId, status }) {
  const existing = await findUserById(id);
  if (!existing) return null;

  if (username && username !== existing.username) {
    const other = await findUserByUsername(username);
    if (other && other.id !== existing.id) throw AppError.badRequest("That username is already taken.");
  }
  if (email && email !== existing.email) {
    const other = await findUserByEmail(email);
    if (other && other.id !== existing.id) throw AppError.badRequest("That email is already in use.");
  }

  const data = {};
  if (name !== undefined) data.name = name;
  if (username !== undefined) data.username = username;
  if (email !== undefined) data.email = email;
  const nextRoleId = roleId !== undefined ? roleId : existing.role_id;
  const role = nextRoleId ? await findRoleById(nextRoleId) : null;
  if (nextRoleId && !role) throw AppError.badRequest("The selected role does not exist.");
  const nextMemberId = memberId !== undefined ? memberId || null : existing.member_id;
  await validateMemberLink(nextMemberId, role, id);
  if (roleId !== undefined) data.role_id = roleId || null;
  if (memberId !== undefined) data.member_id = memberId || null;
  if (status !== undefined) data.status = status;

  const updated = await updateUser(id, data);
  return withRole(updated);
}

export async function resetApiUserPassword(id) {
  const existing = await findUserById(id);
  if (!existing) return null;
  const temporaryPassword = generatePassword();
  const passwordHash = await bcrypt.hash(temporaryPassword, 12);
  const updated = await updateUser(id, { password_hash: passwordHash });
  return { user: await withRole(updated), temporaryPassword };
}

export async function deleteApiUser(id) {
  return deleteUser(id);
}
