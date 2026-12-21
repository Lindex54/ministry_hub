import { asyncHandler } from "../../utils/asyncHandler.js";
import { getMemberEventsData, updateMemberEventAttendance, updateMemberEventReminder, updateMemberEventRsvp } from "./member-events.service.js";

export const getMemberEvents = asyncHandler(async (request, response) => response.json(await getMemberEventsData(request.user.memberId)));
export const updateEventRsvp = asyncHandler(async (request, response) => response.json(await updateMemberEventRsvp(request.user.memberId, request.params.id, request.body.status)));
export const updateEventAttendance = asyncHandler(async (request, response) => response.json(await updateMemberEventAttendance(request.user.memberId, request.params.id, request.body.status)));
export const updateEventReminder = asyncHandler(async (request, response) => response.json(await updateMemberEventReminder(request.user.memberId, request.params.id, request.body.enabled)));
