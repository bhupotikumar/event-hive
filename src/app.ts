import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import config from "./config";
import { authRouter } from "./modules/auth/auth.routes";
import { eventRouter } from "./modules/events/events.routes";
import { bookingsRouter } from "./modules/bookings/bookings.routes";
import { AppError, errorHandler } from "./middleware/error.middleware";

const app = express();

app.use(cors({ origin: config.origin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingsRouter);

app.get("/", (req: Request, res: Response) => {
  res.send({ message: "The server is running!" });
});

app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new AppError("Route not found.", 404));
});

app.use(errorHandler);

export default app;
