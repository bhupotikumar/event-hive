import type { RequestHandler } from "express";
import type { UserRole } from "../modules/auth/auth.interface";
import { AppError } from "./error.middleware";

export const authorizeRoles = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required.", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action.", 403),
      );
    }

    return next();
  };
};
