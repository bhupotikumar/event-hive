import express, { type Request, type Response } from "express";
import cors from "cors";
import config from "./config";
import { authRouter } from "./modules/auth/auth.routes";
import { eventRouter } from "./modules/events/events.routes";
import { bookingsRouter } from "./modules/bookings/bookings.routes";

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

export default app;
