import { pool } from "../../config/db";
import { AppError } from "../../middleware/error.middleware";
import type {
  IBooking,
  IEventDate,
  IUserBookingItem,
} from "./bookings.interface";

interface IEventLockRow {
  id: number;
  date: Date;
  available_seats: number;
  price: string | number;
  organizer_id: number;
}

const bookEventTickets = async (params: {
  eventId: number;
  attendeeId: number;
  ticketsBooked: number;
}): Promise<IBooking> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query<IEventLockRow>(
      `
      SELECT id, date, available_seats, price, organizer_id
      FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [params.eventId],
    );

    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError("Event not found.", 404);
    }

    if (event.organizer_id === params.attendeeId) {
      throw new AppError("Organizers cannot book their own events.", 403);
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        "Cannot book tickets for an event that has already passed.",
        400,
      );
    }

    if (event.available_seats < params.ticketsBooked) {
      throw new AppError("Sold Out / Insufficient seats available.", 400);
    }

    const unitPrice = Number(event.price);
    const totalPrice = (unitPrice * params.ticketsBooked).toFixed(2);

    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats - $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [params.ticketsBooked, params.eventId],
    );

    const bookingResult = await client.query<IBooking>(
      `
      INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at
      `,
      [params.eventId, params.attendeeId, params.ticketsBooked, totalPrice],
    );

    const booking = bookingResult.rows[0];
    if (!booking) {
      throw new AppError("Failed to create booking.", 500);
    }

    await client.query("COMMIT");
    return booking;
  } catch (error: unknown) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getBookingsByUserId = async (
  userId: number,
): Promise<IUserBookingItem[]> => {
  const result = await pool.query<IUserBookingItem>(
    `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    INNER JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC
    `,
    [userId],
  );

  return result.rows;
};

const cancelBookingById = async (
  bookingId: number,
  userId: number,
): Promise<IBooking> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query<IBooking>(
      `
      SELECT id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at
      FROM bookings
      WHERE id = $1
      FOR UPDATE
      `,
      [bookingId],
    );

    const booking = bookingResult.rows[0];
    if (!booking) {
      throw new AppError("Booking not found.", 404);
    }

    if (booking.attendee_id !== userId) {
      throw new AppError(
        "You do not have permission to cancel this booking.",
        403,
      );
    }

    if (booking.status === "cancelled") {
      throw new AppError("Booking is already cancelled.", 409);
    }

    const eventResult = await client.query<IEventDate>(
      `
      SELECT id, date
      FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [booking.event_id],
    );

    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError("Associated event not found.", 404);
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        "Cannot cancel a booking after the event has already passed.",
        400,
      );
    }

    await client.query(
      `
      UPDATE events
      SET available_seats = available_seats + $1,
          updated_at = NOW()
      WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id],
    );

    const updatedBookingResult = await client.query<IBooking>(
      `
      UPDATE bookings
      SET status = 'cancelled',
          updated_at = NOW()
      WHERE id = $1
      RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at
      `,
      [bookingId],
    );

    const updatedBooking = updatedBookingResult.rows[0];
    if (!updatedBooking) {
      throw new AppError("Failed to cancel booking.", 500);
    }

    await client.query("COMMIT");
    return updatedBooking;
  } catch (error: unknown) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingsRepository = {
  bookEventTickets,
  getBookingsByUserId,
  cancelBookingById,
};
