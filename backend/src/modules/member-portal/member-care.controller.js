import { asyncHandler } from "../../utils/asyncHandler.js";
import { createMemberCareRequest, getMemberCareRequests } from "./member-care.service.js";

export const listMemberCareRequests = asyncHandler(async (request, response) => response.json(await getMemberCareRequests(request.user.memberId)));
export const submitMemberCareRequest = asyncHandler(async (request, response) => response.status(201).json(await createMemberCareRequest(request.user.memberId, request.body)));
