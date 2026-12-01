import type { ICreateEventInput, IEvent } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (
  payload: ICreateEventInput,
  id: number,
): Promise<IEvent> => {
  const data = { ...payload, organizer_id: id };
  const event = await eventRepository.createEvent(data);

  return event;
};

export const eventServices = { createEvent };
