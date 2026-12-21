import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  getMemberAnnouncementsData, markMemberAnnouncementRead,
  updateMemberCommunicationPreferences,
} from "./member-announcements.service.js";

export const getMemberAnnouncements = asyncHandler(async (request, response) => {
  response.json(await getMemberAnnouncementsData(request.user.memberId));
});

export const markAnnouncementRead = asyncHandler(async (request, response) => {
  await markMemberAnnouncementRead(request.user.memberId, request.params.id);
  response.status(204).end();
});

export const updateCommunicationPreferences = asyncHandler(async (request, response) => {
  response.json(await updateMemberCommunicationPreferences(request.user.memberId, request.body));
});
