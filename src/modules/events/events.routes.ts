import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/role.middleware";
import { eventController } from "./events.controller";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRoles("organizer"),
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);

router.get("/:id", eventController.getEventById);

router.patch("/:id", authenticate, authorizeRoles("organizer"), eventController.updateEventById);

router.delete("/:id", authenticate, authorizeRoles("organizer"), eventController.deleteEventById);

export const eventRouter = router;
