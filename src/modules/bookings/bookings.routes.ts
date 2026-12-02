import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/role.middleware";
import { bookingsController } from "./bookings.controller";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRoles("attendee", "organizer"),
  bookingsController.bookEventTickets,
);
router.get(
  "/",
  authenticate,
  authorizeRoles("attendee", "organizer"),
  bookingsController.getUserBookings,
);

router.patch(
  "/:id/cancel",
  authenticate,
  authorizeRoles("attendee", "organizer"),
  bookingsController.cancelBooking,
);

export const bookingsRouter = router;
