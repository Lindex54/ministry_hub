import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireLinkedMember } from "../middleware/memberAccess.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { listMemberCareRequests, submitMemberCareRequest } from "../modules/member-portal/member-care.controller.js";
import { createMemberCareRequestBody } from "../modules/member-portal/member-care.validation.js";

export const memberCareRouter = Router();
memberCareRouter.use(authenticate, requireLinkedMember);
memberCareRouter.get("/", listMemberCareRequests);
memberCareRouter.post("/", validate({ body: createMemberCareRequestBody }), submitMemberCareRequest);
