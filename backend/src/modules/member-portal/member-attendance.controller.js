import { asyncHandler } from "../../utils/asyncHandler.js";
import { getMemberAttendanceData } from "./member-attendance.service.js";

export const getMemberAttendance = asyncHandler(async (request, response) => {
  response.json(await getMemberAttendanceData(request.user.memberId));
});
