import { AppError } from "../../middleware/error.middleware";
import parsePositiveIntId from "../../utils/idValidator";
import type { JwtUserPayload } from "../auth/auth.interface";
import type {
  IBooking,
  ICreateBookingInput,
  IUserBookingItem,
} from "./bookings.interface";
import { bookingsRepository } from "./bookings.repository";

const bookEventTickets = async (
  payload: ICreateBookingInput,
  currentUser: JwtUserPayload,
): Promise<IBooking> => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new AppError("Request body must be a valid JSON object.", 400);
  }

  const eventId = parsePositiveIntId(payload.event_id, "event_id");
  const ticketsBooked = parsePositiveIntId(
    payload.tickets_booked,
    "tickets_booked",
  );

  return bookingsRepository.bookEventTickets({
    eventId,
    attendeeId: currentUser.id,
    ticketsBooked,
  });
};

const getUserBookings = async (userId: number): Promise<IUserBookingItem[]> => {
  const validUserId = parsePositiveIntId(userId, "user_id");
  return bookingsRepository.getBookingsByUserId(validUserId);
};

const cancelBooking = async (
  bookingId: number,
  currentUser: JwtUserPayload,
): Promise<IBooking> => {
  const validBookingId = parsePositiveIntId(bookingId, "id");
  const validUserId = parsePositiveIntId(currentUser.id, "user_id");

  return bookingsRepository.cancelBookingById(validBookingId, validUserId);
};

export const bookingsServices = {
  bookEventTickets,
  getUserBookings,
  cancelBooking,
};
