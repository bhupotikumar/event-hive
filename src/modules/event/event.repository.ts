import { pool } from "../../config/db";
import { AppError } from "../../middleware/error.middleware";
import type { ICreateEventInput, IEvent } from "./event.interface";

const createEvent = async (data: ICreateEventInput): Promise<IEvent> => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = data;
  const result = await pool.query<IEvent>(
    `
        INSERT INTO events (title, description, category, date, location, total_seats, price, organizer_id, available_seats)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
        `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
      total_seats,
    ],
  );
  const event = result.rows[0];

  if (!event) {
    throw new AppError("Event creation did not return a record.", 500);
  }
  return event;
};

export const eventRepository = { createEvent };
