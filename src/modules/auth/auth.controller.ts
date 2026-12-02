import type { RequestHandler } from "express";
import { authServices } from "./auth.services";
import type { ILoginUserInput, IRegisterUserInput } from "./auth.interface";
import { AppError } from "../../middleware/error.middleware";

const register: RequestHandler = async (req, res, next) => {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Object.keys(req.body).length === 0
    ) {
      res.status(400).json({
        success: false,
        message: "Request body is required.",
      });
      return;
    }
    const user = await authServices.register(req.body as IRegisterUserInput);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }
    next(error);
  }
};

const login: RequestHandler = async (req, res, next) => {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Object.keys(req.body).length === 0
    ) {
      res.status(400).json({
        success: false,
        message: "Request body is required.",
      });
      return;
    }

    const result = await authServices.login(req.body as ILoginUserInput);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }
    next(error);
  }
};

export const authController = { register, login };
