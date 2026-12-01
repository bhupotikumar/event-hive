import { compare, hash } from "bcrypt";

const hashPassword = async (password: string) => {
  return await hash(password, 12);
};

const comparePassword = async (password: string, hashPassword: string) => {
  return await compare(password, hashPassword);
};

export const passwordHelpers = {
  hashPassword,
  comparePassword,
};
