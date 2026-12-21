import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { getMemberAttendance } from "../modules/member-portal/member-attendance.controller.js";

export const memberAttendanceRouter = Router();

memberAttendanceRouter.get("/", authenticate, requireLinkedMember, getMemberAttendance);
