import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { getMemberProfile, updateMemberProfile } from "../modules/member-portal/member-profile.controller.js";
import { updateMemberProfileBody } from "../modules/member-portal/member-profile.validation.js";

export const memberProfileRouter = Router();

memberProfileRouter.use(authenticate, requireLinkedMember);
memberProfileRouter.get("/", getMemberProfile);
memberProfileRouter.patch("/", validate({ body: updateMemberProfileBody }), updateMemberProfile);
