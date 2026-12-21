import { AppError } from "../utils/AppError.js";

export function requireLinkedMember(request, _response, next) {
  if (request.user?.role !== "Member" || !request.user?.memberId) {
    return next(AppError.forbidden("This area is only available to linked member accounts."));
  }
  next();
}
