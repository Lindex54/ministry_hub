import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { getMemberDashboard } from "../modules/member-portal/member-dashboard.controller.js";

export const memberDashboardRouter = Router();

memberDashboardRouter.get("/", authenticate, requireLinkedMember, getMemberDashboard);
