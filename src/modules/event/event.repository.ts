import { pool } from "../../config/db";
import { AppError } from "../../middleware/error.middleware";
import type { ICreateEventInput, IEvent, IEventQuery } from "./event.interface";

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

const escapeLikePattern = (value: string): string =>
  value.replace(/[\\%_]/g, "\\$&");

const getAllEvents = async (query: IEventQuery = {}) => {
  const hasSearch =
    typeof query.search === "string" && query.search.trim().length > 0;

  if (!hasSearch) {
    const result = await pool.query<IEvent>(
      `
      SELECT *
      FROM events
      ORDER BY created_at DESC, id DESC
      `,
    );
    return result.rows;
  }

  const pattern = `%${escapeLikePattern(query.search!.trim())}%`;

  const result = await pool.query<IEvent>(
    `
    SELECT *
    FROM events
    WHERE title ILIKE $1 ESCAPE '\\' OR description ILIKE $1 ESCAPE '\\'
    ORDER BY created_at DESC, id DESC
    `,
    [pattern],
  );
  const events = result.rows;
  return events;
};

export const eventRepository = {
  createEvent,
  getAllEvents,
};
