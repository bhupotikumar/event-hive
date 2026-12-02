import type { RequestHandler } from "express";
import { bookingsServices } from "./bookings.services";
import { AppError } from "../../middleware/error.middleware";
import type { ICreateBookingInput } from "./bookings.interface";
import parsePositiveIntId from "../../utils/idValidator";

const bookEventTickets: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Object.keys(req.body).length === 0
    ) {
      throw new AppError("Booking details are required.", 400);
    }

    const booking = await bookingsServices.bookEventTickets(
      req.body as ICreateBookingInput,
      req.user,
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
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

const getUserBookings: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    const bookings = await bookingsServices.getUserBookings(req.user.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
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

const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    const bookingId = parsePositiveIntId(req.params.id, "id");
    const cancelledBooking = await bookingsServices.cancelBooking(
      bookingId,
      req.user,
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: cancelledBooking,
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

export const bookingsController = {
  bookEventTickets,
  getUserBookings,
  cancelBooking,
};
