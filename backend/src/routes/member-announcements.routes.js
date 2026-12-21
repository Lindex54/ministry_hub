import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  getMemberAnnouncements, markAnnouncementRead, updateCommunicationPreferences,
} from "../modules/member-portal/member-announcements.controller.js";
import {
  memberAnnouncementParams, memberCommunicationPreferencesBody,
} from "../modules/member-portal/member-announcements.validation.js";

export const memberAnnouncementsRouter = Router();

memberAnnouncementsRouter.use(authenticate, requireLinkedMember);
memberAnnouncementsRouter.get("/", getMemberAnnouncements);
memberAnnouncementsRouter.patch("/:id/read", validate({ params: memberAnnouncementParams }), markAnnouncementRead);
memberAnnouncementsRouter.patch("/preferences", validate({ body: memberCommunicationPreferencesBody }), updateCommunicationPreferences);
