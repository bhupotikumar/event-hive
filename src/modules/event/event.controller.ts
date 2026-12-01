import type { RequestHandler } from "express";
import { eventServices } from "./event.services";
import type { ICreateEventInput, IEvent, IEventQuery } from "./event.interface";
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
      return;
    }
    next(error);
  }
};

const getAllEvents: RequestHandler = async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const query: IEventQuery | undefined = search ? { search } : undefined;
    const result = await eventServices.getAllEvents(query);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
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

const getEventById: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await eventServices.getEventById(id);
    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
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

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
};
