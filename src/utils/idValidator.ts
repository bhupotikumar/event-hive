import { AppError } from "../middleware/error.middleware";

export const parsePositiveIntId = (rawId: string | undefined): number => {
  if (!rawId || !/^\d+$/.test(rawId)) {
    throw new AppError("Invalid event ID.", 400);
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new AppError("Invalid event ID.", 400);
  }

  return parsed;
};