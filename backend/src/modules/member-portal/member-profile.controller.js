import { asyncHandler } from "../../utils/asyncHandler.js";
import { getMemberProfileData, updateMemberProfileData } from "./member-profile.service.js";

export const getMemberProfile = asyncHandler(async (request, response) => {
  response.json(await getMemberProfileData(request.user.memberId));
});

export const updateMemberProfile = asyncHandler(async (request, response) => {
  response.json(await updateMemberProfileData(request.user.memberId, request.body));
});
