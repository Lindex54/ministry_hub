import { asyncHandler } from "../../utils/asyncHandler.js";
import { getMemberGivingData } from "./member-giving.service.js";
export const getMemberGiving = asyncHandler(async (request, response) => response.json(await getMemberGivingData(request.user.memberId)));
