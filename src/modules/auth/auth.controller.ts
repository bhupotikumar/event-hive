import type { RequestHandler } from "express";
import { authServices } from "./auth.services";
import type { IRegisterUserInput } from "./auth.interface";
import { AppError } from "../../middleware/error.middleware";

const register: RequestHandler = async (req, res) => {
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
  }
};

export const authController = { register };
