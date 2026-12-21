import { asyncHandler } from "../../utils/asyncHandler.js";
import { getMemberSecurityData } from "./member-security.service.js";

export const getMemberSecurity = asyncHandler(async (request, response) => {
  response.json(await getMemberSecurityData(request.user.sub, request.query.page));
});
