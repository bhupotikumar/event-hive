import { configDotenv } from "dotenv";
import type { SignOptions } from "jsonwebtoken";
import path from "path";

configDotenv({ path: path.join(process.cwd(), ".env") });

const required = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const config = {
  port: Number(process.env.PORT || 5000),
  origin: process.env.ORIGIN || "http://localhost:5000",
  connection_string: required("DATABASE_URL"),
  jwt_secret: required("JWT_SECRET"),
  jwt_expires_in: (process.env.JWT_EXPIRES_IN ||
    "7d") as SignOptions["expiresIn"],
};

export default config;
