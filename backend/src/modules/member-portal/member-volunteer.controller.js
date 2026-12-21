import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  getMemberVolunteerSchedule, markMemberVolunteerNotificationRead,
  requestMemberVolunteerReplacement, respondToMemberVolunteerAssignment,
} from "./member-volunteer.service.js";

export const getVolunteerSchedule = asyncHandler(async (request, response) => {
  response.json(await getMemberVolunteerSchedule(request.user.memberId));
});

export const respondToVolunteerAssignment = asyncHandler(async (request, response) => {
  response.json(await respondToMemberVolunteerAssignment(request.user.memberId, request.params.id, request.body));
});

export const requestVolunteerReplacement = asyncHandler(async (request, response) => {
  response.json(await requestMemberVolunteerReplacement(request.user.memberId, request.params.id, request.body.reason));
});

export const markVolunteerNotificationRead = asyncHandler(async (request, response) => {
  await markMemberVolunteerNotificationRead(request.user.memberId, request.params.id);
  response.status(204).end();
});
