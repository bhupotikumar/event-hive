import { type NextFunction, type Request, type Response } from "express";

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function isPgErrorWithCode(
  error: unknown,
  code: string,
): error is { code: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  );
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  if (isPgErrorWithCode(err, "22P02")) {
    res.status(400).json({
      success: false,
      message: "Invalid input format.",
    });
    return;
  }

  if (isPgErrorWithCode(err, "23502")) {
    res.status(400).json({
      success: false,
      message: "Missing required field.",
    });
    return;
  }

  if (isPgErrorWithCode(err, "23505")) {
    res.status(409).json({
      success: false,
      message: "Resource already exists.",
    });
    return;
  }

  if (isPgErrorWithCode(err, "23514")) {
    res.status(400).json({
      success: false,
      message: "Invalid field value.",
    });
    return;
  }

  const message =
    process.env.NODE_ENV === "production"
      ? "Internal server error."
      : err instanceof Error
        ? err.message
        : "Internal server error.";

  res.status(500).json({
    success: false,
    message,
  });
}
