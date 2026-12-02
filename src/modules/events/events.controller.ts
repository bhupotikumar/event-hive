import type { RequestHandler } from "express";
import { eventServices } from "./events.services";
import type {
  ICreateEventInput,
  IEventQuery,
  IUpdateEventInput,
} from "./events.interface";
import { AppError } from "../../middleware/error.middleware";
import parsePositiveIntId from "../../utils/idValidator";

const createEvent: RequestHandler = async (req, res, next) => {
  try {
    const userId = Number(req.user?.id);
    if (!req.user?.id || Number.isNaN(userId) || userId <= 0) {
      next(new AppError("Unauthorized: valid user ID is missing.", 401));
      return;
    }

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Object.keys(req.body).length === 0
    ) {
      next(new AppError("Request body is required.", 400));
      return;
    }

    const result = await eventServices.createEvent(
      req.body as ICreateEventInput,
      userId,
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
    const rawEventId = req.params.id;
    const eventId = parsePositiveIntId(
      typeof rawEventId === "string" ? rawEventId : undefined,
    );
    const result = await eventServices.getEventById(eventId);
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

const updateEventById: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    const rawEventId = req.params.id;
    const eventId = parsePositiveIntId(
      typeof rawEventId === "string" ? rawEventId : undefined,
    );
    const updatedEvent = await eventServices.updateEventById(
      eventId,
      req.body as IUpdateEventInput,
      req.user,
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: updatedEvent,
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

const deleteEventById: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    const rawEventId = req.params.id;
    const eventId = parsePositiveIntId(
      typeof rawEventId === "string" ? rawEventId : undefined,
    );
    await eventServices.deleteEventById(eventId, req.user);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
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

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEventById,
  deleteEventById,
};
