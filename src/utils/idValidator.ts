import { AppError } from "../middleware/error.middleware";

const parsePositiveIntId = (value: unknown, fieldName = "id"): number => {
  let num: number;

  if (typeof value === "number") {
    num = value;
  } else if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new AppError(`${fieldName} must be a positive integer.`, 400);
    }
    num = Number(trimmed);
  } else {
    throw new AppError(`${fieldName} must be a positive integer.`, 400);
  }

  if (!Number.isInteger(num) || !Number.isSafeInteger(num) || num <= 0) {
    throw new AppError(`${fieldName} must be a positive integer.`, 400);
  }

  return num;
};

export default parsePositiveIntId;
