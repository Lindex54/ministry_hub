import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { getMemberEvents, updateEventAttendance, updateEventReminder, updateEventRsvp } from "../modules/member-portal/member-events.controller.js";
import { memberEventAttendanceBody, memberEventParams, memberEventReminderBody, memberEventRsvpBody } from "../modules/member-portal/member-events.validation.js";

export const memberEventsRouter = Router();
memberEventsRouter.use(authenticate, requireLinkedMember);
memberEventsRouter.get("/", getMemberEvents);
memberEventsRouter.patch("/:id/rsvp", validate({ params: memberEventParams, body: memberEventRsvpBody }), updateEventRsvp);
memberEventsRouter.patch("/:id/attendance", validate({ params: memberEventParams, body: memberEventAttendanceBody }), updateEventAttendance);
memberEventsRouter.patch("/:id/reminder", validate({ params: memberEventParams, body: memberEventReminderBody }), updateEventReminder);
