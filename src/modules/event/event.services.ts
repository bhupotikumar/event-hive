import type { ICreateEventInput, IEvent, IEventQuery } from "./event.interface";
import { eventRepository } from "./event.repository";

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
  const event = await eventRepository.getEventById(id);
  return event;
};

export const eventServices = {
  createEvent,
  getAllEvents,
  getEventById,
};
