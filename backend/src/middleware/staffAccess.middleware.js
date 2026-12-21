import { AppError } from "../utils/AppError.js";

export function requireStaff(request, _response, next) {
  if (!request.user?.role || request.user.role === "Member") {
    return next(AppError.forbidden("This resource is only available to church staff."));
  }
  next();
}
