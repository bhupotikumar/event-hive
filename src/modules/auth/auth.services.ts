import { AppError, isPgErrorWithCode } from "../../middleware/error.middleware";
import { jwtHelpers } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelpers";
import type {
  ILoginUserInput,
  ILoginUserResult,
  IPublicUser,
  IRegisterUserInput,
} from "./auth.interface";
import { authRepository } from "./auth.repository";

const register = async (payload: IRegisterUserInput): Promise<IPublicUser> => {
  const { name, email, password, role } = payload;
  if (!name || !email || !password) {
    throw new AppError("Name, email and password is required.", 400);
  }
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
    throw new AppError("Validation Error", 400);
  }
};

const login = async (payload: ILoginUserInput): Promise<ILoginUserResult> => {
  const { email, password } = payload;
  if (!email || !password) {
    throw new AppError("Email and password is required.", 400);
  }
  const normalizedEmail = email.trim().toLowerCase();

  const user = await authRepository.findUserByEmail(normalizedEmail);
  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const isPasswordValid = await passwordHelpers.comparePassword(
    password,
    user?.password,
  );
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password.", 401);
  }

  const token = jwtHelpers.signAccessToken({ id: user.id, role: user.role });

  const publicUser: IPublicUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  return { token, user: publicUser };
};

export const authServices = { register, login };
