export type UserRole = "attendee" | "organizer";

export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at?: Date;
}

export interface IRegisterUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export type IPublicUser = Omit<IUser, "password">;

export interface JwtUserPayload {
  id: number;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtUserPayload;
    }
  }
}
