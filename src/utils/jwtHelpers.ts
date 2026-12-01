import jwt from "jsonwebtoken";
import type { JwtUserPayload, UserRole } from "../modules/auth/auth.interface";
import config from "../config";

const VALID_ROLES: readonly UserRole[] = ["attendee", "organizer"];

const signAccessToken = (payload: JwtUserPayload): string => {
  return jwt.sign({ id: payload.id, role: payload.role }, config.jwt_secret, {
    expiresIn: config.jwt_expires_in ? config.jwt_expires_in : "7d",
  });
};

const extractToken = (authHeader: string | undefined): string | null => {
  if (!authHeader) return null;
  const trimmed = authHeader.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(/\s+/);
  if (parts.length === 2 && parts[0]?.toLowerCase() === "bearer") {
    return parts[1] ?? null;
  }
  if (parts.length === 1) {
    return parts[0] || null;
  }
  return null;
};

const isJwtUserPayload = (decoded: unknown): decoded is JwtUserPayload => {
  if (typeof decoded !== "object" || decoded === null) return false;
  const record = decoded as Record<string, unknown>;
  return (
    typeof record.id === "number" &&
    Number.isInteger(record.id) &&
    typeof record.role === "string" &&
    VALID_ROLES.includes(record.role as UserRole)
  );
};

export const jwtHelpers = { signAccessToken, extractToken, isJwtUserPayload };
