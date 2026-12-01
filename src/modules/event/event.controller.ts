import type { RequestHandler } from "express";
import { eventServices } from "./event.services";
import type { ICreateEventInput } from "./event.interface";
import { AppError } from "../../middleware/error.middleware";

const createEvent: RequestHandler = async (req, res, next) => {
  try {
    const result = await eventServices.createEvent(
      req.body as ICreateEventInput,
      Number(req.user?.id),
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: true,
      message: "Internal server error",
    });
    next(error);
  }
};

export const eventCotroller = { createEvent };
