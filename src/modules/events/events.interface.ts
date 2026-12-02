export interface IEventOrganizer {
  id: number;
  name: string;
  email: string;
}

export interface IEvent {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
  organizer_id: number;
  organizer?: IEventOrganizer | null;
  created_at: Date;
  updated_at: Date;
}

export interface ICreateEventInput {
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  price: number;
  organizer_id: number;
}

export interface IUpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string | Date;
  location?: string;
  total_seats?: number;
  price?: number;
}

export interface IUpdateEventRecord {
  title?: string;
  description?: string;
  category?: string;
  date?: Date;
  location?: string;
  total_seats?: number;
  available_seats?: number;
  price?: number;
}

export interface IEventQuery {
  search?: string;
}
