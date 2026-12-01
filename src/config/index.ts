import { configDotenv } from "dotenv";
import path from "path";

configDotenv({ path: path.join(process.cwd(), ".env") });

const config = {
  port: process.env.PORT,
  origin: process.env.ORIGIN,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET,
};

export default config;
