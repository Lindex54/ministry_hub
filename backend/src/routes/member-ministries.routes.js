import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { getMemberMinistries } from "../modules/member-portal/member-ministries.controller.js";

export const memberMinistriesRouter = Router();

memberMinistriesRouter.get("/", authenticate, requireLinkedMember, getMemberMinistries);
