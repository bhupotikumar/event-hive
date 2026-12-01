import type { RequestHandler } from "express";
import { authServices } from "./auth.services";
import type { ILoginUserInput, IRegisterUserInput } from "./auth.interface";
import { AppError } from "../../middleware/error.middleware";

const register: RequestHandler = async (req, res, next) => {
  try {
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

    res.status(500).json({
      success: false,
      message: "Internal server error!",
    });
    next(error);
  }
};

const login: RequestHandler = async (req, res, next) => {
  try {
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
