import { asyncHandler } from "../../utils/asyncHandler.js";
import { getMemberDashboardData } from "./member-dashboard.service.js";

export const getMemberDashboard = asyncHandler(async (request, response) => {
  response.json(await getMemberDashboardData(request.user.memberId));
});
