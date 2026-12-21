import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { getMemberSecurity } from "../modules/member-portal/member-security.controller.js";

export const memberSecurityRouter = Router();

memberSecurityRouter.get("/", authenticate, requireLinkedMember, getMemberSecurity);
