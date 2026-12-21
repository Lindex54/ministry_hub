import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { getMemberGiving } from "../modules/member-portal/member-giving.controller.js";
export const memberGivingRouter = Router();
memberGivingRouter.get("/", authenticate, requireLinkedMember, getMemberGiving);
