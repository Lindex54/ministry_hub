import { AppError } from "../../utils/AppError.js";
import { getApiMemberById, updateApiMember } from "../members/member.service.js";

export async function getMemberProfileData(memberId) {
  const member = await getApiMemberById(memberId);
  if (!member) throw AppError.notFound("The member record linked to this account was not found.");
  return member;
}

export async function updateMemberProfileData(memberId, values) {
  const member = await updateApiMember(memberId, values);
  if (!member) throw AppError.notFound("The member record linked to this account was not found.");
  return member;
}
