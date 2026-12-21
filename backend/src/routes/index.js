import { Router } from "express";
import { isDatabaseConfigured } from "../config/environment.js";
import { testConnection } from "../config/database.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { dashboardRouter } from "./dashboard.routes.js";
import { membersRouter } from "./members.routes.js";
import { branchesRouter } from "./branches.routes.js";
import { ministriesRouter } from "./ministries.routes.js";
import { visitorsRouter } from "./visitors.routes.js";
import { communicationsRouter } from "./communications.routes.js";
import { staffRouter } from "./staff.routes.js";
import { followUpTasksRouter } from "./follow-up-tasks.routes.js";
import { authRouter } from "./auth.routes.js";
import { usersRouter } from "./users.routes.js";
import { rolesRouter } from "./roles.routes.js";
import { locationsRouter } from "./locations.routes.js";
import { auditLogsRouter } from "./audit-logs.routes.js";
import { memberDashboardRouter } from "./member-dashboard.routes.js";
import { memberProfileRouter } from "./member-profile.routes.js";
import { memberAttendanceRouter } from "./member-attendance.routes.js";
import { memberMinistriesRouter } from "./member-ministries.routes.js";
import { memberVolunteerRouter } from "./member-volunteer.routes.js";
import { memberAnnouncementsRouter } from "./member-announcements.routes.js";
import { memberEventsRouter } from "./member-events.routes.js";
import { memberCareRouter } from "./member-care.routes.js";
import { memberGivingRouter } from "./member-giving.routes.js";
import { memberSecurityRouter } from "./member-security.routes.js";
import { auditRequest } from "../middleware/audit.middleware.js";
import { authenticate, identifyUser } from "../middleware/auth.middleware.js";
import { requireStaff } from "../middleware/staffAccess.middleware.js";

export const router = Router();

router.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

// Separate from /health so uptime checks can stay fast; this one touches MySQL.
router.get(
  "/health/db",
  asyncHandler(async (_request, response) => {
    if (!isDatabaseConfigured()) {
      return response.status(503).json({ status: "not-configured", message: "MySQL is not configured. See backend/.env.example." });
    }
    const result = await testConnection();
    if (result.connected) {
      return response.json({ status: "ok", serverVersion: result.serverVersion });
    }
    response.status(503).json({ status: "unreachable", reason: result.reason });
  })
);

router.use(identifyUser, auditRequest);

router.use("/dashboard", authenticate, requireStaff, dashboardRouter);
router.use("/members", authenticate, requireStaff, membersRouter);
router.use("/branches", authenticate, requireStaff, branchesRouter);
router.use("/ministries", authenticate, requireStaff, ministriesRouter);
router.use("/visitors", authenticate, requireStaff, visitorsRouter);
router.use("/communications", authenticate, requireStaff, communicationsRouter);
router.use("/staff", authenticate, requireStaff, staffRouter);
router.use("/follow-up-tasks", authenticate, requireStaff, followUpTasksRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/roles", authenticate, requireStaff, rolesRouter);
router.use("/locations", authenticate, locationsRouter);
router.use("/audit-logs", auditLogsRouter);
router.use("/member-dashboard", memberDashboardRouter);
router.use("/member-profile", memberProfileRouter);
router.use("/member-attendance", memberAttendanceRouter);
router.use("/member-ministries", memberMinistriesRouter);
router.use("/member-volunteer-schedule", memberVolunteerRouter);
router.use("/member-announcements", memberAnnouncementsRouter);
router.use("/member-events", memberEventsRouter);
router.use("/member-care", memberCareRouter);
router.use("/member-giving", memberGivingRouter);
router.use("/member-security", memberSecurityRouter);

// Remaining domain modules (attendance, evangelism,
// services, events, ...) mount their routers
// here as each is implemented.
