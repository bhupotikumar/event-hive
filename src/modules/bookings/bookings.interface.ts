export type BookingStatus = "confirmed" | "cancelled";

export interface IBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ICreateBookingInput {
  event_id: number;
  tickets_booked: number;
}

export interface IBookingEvent {
  id: number;
  title: string;
  date: Date;
  location: string;
}

export interface IUserBookingItem {
  id: number;
  event: IBookingEvent;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
}

export interface IEventDate {
  id: number;
  date: Date;
}