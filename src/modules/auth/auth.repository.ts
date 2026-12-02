import { pool } from "../../config/db";
import type { IPublicUser, IRegisterUserInput, IUser } from "./auth.interface";

const createUser = async (data: IRegisterUserInput): Promise<IPublicUser> => {
  const { name, email, password, role } = data;
  const result = await pool.query<IPublicUser>(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, password, role],
  );

  const user = result.rows[0];
  if (!user) {
    throw new Error("User creation did not return a user record");
  }

  return user;
};

const findUserByEmail = async (email: string): Promise<IUser | null> => {
  const result = await pool.query<IUser>(
    `
    SELECT id, name, email, password, role
    FROM users
    WHERE email = $1
    `,
    [email],
  );

  return result.rows[0] ?? null;
};

export const authRepository = { createUser, findUserByEmail };
