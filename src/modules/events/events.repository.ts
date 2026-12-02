import { pool } from "../../config/db";
import { AppError } from "../../middleware/error.middleware";
import type {
  ICreateEventInput,
  IEvent,
  IEventQuery,
  IUpdateEventRecord,
} from "./events.interface";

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

const findEventById = async (eventId: number): Promise<IEvent | null> => {
  const result = await pool.query<IEvent>(
    `
    SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      CASE
        WHEN u.id IS NULL THEN NULL
        ELSE json_build_object(
          'id', u.id,
          'name', u.name,
          'email', u.email
        )
      END AS organizer,
      e.created_at,
      e.updated_at
    FROM events e
    LEFT JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [eventId],
  );
  const event = result.rows[0];

  if (!event) {
    throw new AppError("The event is not founded!", 404);
  }
  return event;
};

const getConfirmedTicketsSold = async (eventId: number): Promise<number> => {
  const result = await pool.query<{ total_sold: string }>(
    `
    SELECT COALESCE(SUM(tickets_booked), 0)::text AS total_sold
    FROM bookings
    WHERE event_id = $1
      AND status = 'confirmed'
    `,
    [eventId],
  );

  return Number(result.rows[0]?.total_sold ?? 0);
};

const updateEventById = async (
  eventId: number,
  updates: IUpdateEventRecord,
): Promise<IEvent | null> => {
  const setClauses: string[] = [];
  const values: unknown[] = [];

  const fieldEntries: Array<[keyof IUpdateEventRecord, unknown]> = [
    ["title", updates.title],
    ["description", updates.description],
    ["category", updates.category],
    ["date", updates.date],
    ["location", updates.location],
    ["total_seats", updates.total_seats],
    ["available_seats", updates.available_seats],
    ["price", updates.price],
  ];

  for (const [column, value] of fieldEntries) {
    if (value !== undefined) {
      values.push(value);
      setClauses.push(`${column} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return findEventById(eventId);
  }

  setClauses.push("updated_at = NOW()");
  values.push(eventId);

  const sql = `
    UPDATE events
    SET ${setClauses.join(", ")}
    WHERE id = $${values.length}
    RETURNING *
  `;

  const result = await pool.query<IEvent>(sql, values);
  return result.rows[0] ?? null;
};

const hasConfirmedBookings = async (eventId: number): Promise<boolean> => {
  const result = await pool.query<{ exists: boolean }>(
    `
    SELECT EXISTS (
      SELECT 1
      FROM bookings
      WHERE event_id = $1
        AND status = 'confirmed'
    ) AS exists
    `,
    [eventId],
  );

  return Boolean(result.rows[0]?.exists);
};

const deleteEventById = async (eventId: number): Promise<boolean> => {
  const result = await pool.query(
    `
    DELETE FROM events
    WHERE id = $1
    RETURNING id
    `,
    [eventId],
  );

  return (result.rowCount ?? 0) > 0;
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  findEventById,
  updateEventById,
  getConfirmedTicketsSold,
  hasConfirmedBookings,
  deleteEventById,
};
