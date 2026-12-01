import { pool } from "../../config/db";
import type { IPublicUser, IRegisterUserInput } from "./auth.interface";

const createUser = async (data: IRegisterUserInput): Promise<IPublicUser> => {
  const { name, email, password, role } = data;
  const result = await pool.query<IPublicUser>(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role
    `,
    [name, email, password, role],
  );

  const user = result.rows[0];
  if (!user) {
    throw new Error("User creation did not return a user record");
  }

  return user;
};

export const authRepository = { createUser };
