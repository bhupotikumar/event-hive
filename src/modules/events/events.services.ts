import { AppError } from "../../middleware/error.middleware";
import type { JwtUserPayload } from "../auth/auth.interface";
import type {
  ICreateEventInput,
  IEvent,
  IEventQuery,
  IUpdateEventInput,
  IUpdateEventRecord,
} from "./events.interface";
import { eventRepository } from "./events.repository";

const createEvent = async (
  payload: ICreateEventInput,
  id: number,
): Promise<IEvent> => {
  const data = { ...payload, organizer_id: id };
  const event = await eventRepository.createEvent(data);

  return event;
};

const getAllEvents = async (query: IEventQuery = {}): Promise<IEvent[]> => {
  const trimmedSearch =
    typeof query.search === "string" ? query.search.trim() : undefined;
  const events = await eventRepository.getAllEvents({
    ...(trimmedSearch && trimmedSearch.length > 0
      ? { search: trimmedSearch }
      : {}),
  });
  return events;
};

const getEventById = async (id: number) => {
  const event = await eventRepository.findEventById(id);
  return event;
};

const sanitizeUpdatePayload = (
  payload: IUpdateEventInput,
): IUpdateEventRecord => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new AppError("Request body must be a valid JSON object.", 400);
  }

  const record: IUpdateEventRecord = {};
  let hasAnyField = false;

  if (payload.title !== undefined) {
    hasAnyField = true;
    if (
      typeof payload.title !== "string" ||
      payload.title.trim().length === 0
    ) {
      throw new AppError("title must be a non-empty string.", 400);
    }
    record.title = payload.title.trim();
  }

  if (payload.description !== undefined) {
    hasAnyField = true;
    if (
      typeof payload.description !== "string" ||
      payload.description.trim().length === 0
    ) {
      throw new AppError("description must be a non-empty string.", 400);
    }
    record.description = payload.description.trim();
  }

  if (payload.category !== undefined) {
    hasAnyField = true;
    if (
      typeof payload.category !== "string" ||
      payload.category.trim().length === 0
    ) {
      throw new AppError("category must be a non-empty string.", 400);
    }
    record.category = payload.category.trim();
  }

  if (payload.location !== undefined) {
    hasAnyField = true;
    if (
      typeof payload.location !== "string" ||
      payload.location.trim().length === 0
    ) {
      throw new AppError("location must be a non-empty string.", 400);
    }
    record.location = payload.location.trim();
  }

  if (payload.date !== undefined) {
    hasAnyField = true;
    const parsedDate =
      payload.date instanceof Date ? payload.date : new Date(payload.date);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError("date must be a valid date.", 400);
    }
    record.date = parsedDate;
  }

  if (payload.total_seats !== undefined) {
    hasAnyField = true;
    if (
      typeof payload.total_seats !== "number" ||
      !Number.isInteger(payload.total_seats) ||
      payload.total_seats < 0
    ) {
      throw new AppError("total_seats must be a non-negative integer.", 400);
    }
    record.total_seats = payload.total_seats;
  }

  if (payload.price !== undefined) {
    hasAnyField = true;
    if (
      typeof payload.price !== "number" ||
      Number.isNaN(payload.price) ||
      !Number.isFinite(payload.price) ||
      payload.price < 0
    ) {
      throw new AppError("price must be a non-negative number.", 400);
    }
    record.price = payload.price;
  }

  if (!hasAnyField) {
    throw new AppError(
      "At least one updatable field (title, description, category, date, location, total_seats, price) is required.",
      400,
    );
  }

  return record;
};

const updateEventById = async (
  eventId: number,
  payload: IUpdateEventInput,
  currentUser: JwtUserPayload,
): Promise<IEvent> => {
  const sanitizedUpdates = sanitizeUpdatePayload(payload);

  const existingEvent = await eventRepository.findEventById(eventId);
  if (!existingEvent) {
    throw new AppError("Event not found.", 404);
  }

  if (existingEvent.organizer_id !== currentUser.id) {
    throw new AppError("You do not have permission to update this event.", 403);
  }

  if (sanitizedUpdates.total_seats !== undefined) {
    const confirmedSold =
      await eventRepository.getConfirmedTicketsSold(eventId);
    const nextAvailableSeats = sanitizedUpdates.total_seats - confirmedSold;

    if (nextAvailableSeats < 0) {
      throw new AppError(
        `Cannot set total_seats to ${sanitizedUpdates.total_seats}; ${confirmedSold} confirmed tickets have already been sold.`,
        400,
      );
    }

    sanitizedUpdates.available_seats = nextAvailableSeats;
  }

  const updatedEvent = await eventRepository.updateEventById(
    eventId,
    sanitizedUpdates,
  );

  if (!updatedEvent) {
    throw new AppError("Event not found.", 404);
  }

  return updatedEvent;
};

const deleteEventById = async (
  eventId: number,
  currentUser: JwtUserPayload,
): Promise<null> => {
  const existingEvent = await eventRepository.findEventById(eventId);
  if (!existingEvent) {
    throw new AppError("Event not found.", 404);
  }

  if (existingEvent.organizer_id !== currentUser.id) {
    throw new AppError("You do not have permission to delete this event.", 403);
  }

  const hasConfirmed = await eventRepository.hasConfirmedBookings(eventId);
  if (hasConfirmed) {
    throw new AppError(
      "Cannot delete an event that has confirmed bookings.",
      400,
    );
  }

  const deleted = await eventRepository.deleteEventById(eventId);
  if (!deleted) {
    throw new AppError("Event not found.", 404);
  }

  return null;
};

export const eventServices = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEventById,
  deleteEventById,
};
