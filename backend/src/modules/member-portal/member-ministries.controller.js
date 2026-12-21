import { asyncHandler } from "../../utils/asyncHandler.js";
import { getMemberMinistriesData } from "./member-ministries.service.js";

export const getMemberMinistries = asyncHandler(async (request, response) => {
  response.json(await getMemberMinistriesData(request.user.memberId));
});
