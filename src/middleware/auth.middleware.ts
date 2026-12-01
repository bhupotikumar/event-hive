import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";
import config from "../config";
import { AppError } from "./error.middleware";
import { jwtHelpers } from "../utils/jwtHelpers";

export const authenticate: RequestHandler = (req, _res, next) => {
  const token = jwtHelpers.extractToken(req.headers.authorization);
  if (!token) {
    return next(new AppError("Authentication token is missing.", 401));
  }

  try {
    const decoded = jwt.verify(token, config.jwt_secret);
    if (!jwtHelpers.isJwtUserPayload(decoded)) {
      return next(new AppError("Invalid token payload.", 401));
    }

    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch {
    return next(new AppError("Invalid or expired authentication token.", 401));
  }
};
