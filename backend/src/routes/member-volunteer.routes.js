import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  getVolunteerSchedule, markVolunteerNotificationRead,
  requestVolunteerReplacement, respondToVolunteerAssignment,
} from "../modules/member-portal/member-volunteer.controller.js";
import {
  requestVolunteerReplacementBody, respondToVolunteerAssignmentBody,
  volunteerAssignmentParams, volunteerNotificationParams,
} from "../modules/member-portal/member-volunteer.validation.js";

export const memberVolunteerRouter = Router();

memberVolunteerRouter.use(authenticate, requireLinkedMember);
memberVolunteerRouter.get("/", getVolunteerSchedule);
memberVolunteerRouter.patch("/assignments/:id/respond", validate({ params: volunteerAssignmentParams, body: respondToVolunteerAssignmentBody }), respondToVolunteerAssignment);
memberVolunteerRouter.post("/assignments/:id/replacement-request", validate({ params: volunteerAssignmentParams, body: requestVolunteerReplacementBody }), requestVolunteerReplacement);
memberVolunteerRouter.patch("/notifications/:id/read", validate({ params: volunteerNotificationParams }), markVolunteerNotificationRead);
