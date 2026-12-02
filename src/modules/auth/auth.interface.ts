export type UserRole = "attendee" | "organizer";

export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at?: Date;
}

export type IPublicUser = Omit<IUser, "password">;

export interface IRegisterUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}
export interface ILoginUserInput {
  email: string;
  password: string;
}

export interface ILoginUserResult {
  token: string;
  user: IPublicUser;
}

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
