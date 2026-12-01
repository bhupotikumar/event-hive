import { AppError, isPgErrorWithCode } from "../../middleware/error.middleware";
import { passwordHelpers } from "../../utils/passwordHelpers";
import type { IPublicUser, IRegisterUserInput } from "./auth.interface";
import { authRepository } from "./auth.repository";

const register = async (payload: IRegisterUserInput): Promise<IPublicUser> => {
  const { name, email, password, role } = payload;
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const hashedPassword = await passwordHelpers.hashPassword(password);

  try {
    return await authRepository.createUser({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: role ? role : "attendee",
    });
  } catch (error: unknown) {
    if (isPgErrorWithCode(error, "23505")) {
      throw new AppError("An account with this email already exists.", 409);
    }
    throw error;
  }
};

export const authServices = { register };
