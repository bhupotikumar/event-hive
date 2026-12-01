import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRoles } from "../../middleware/role.middleware";
import { eventCotroller } from "./event.controller";

const router = Router();

router.post(
  "/",
  authenticate,
  authorizeRoles("organizer"),
  eventCotroller.createEvent,
);

// router.get("/");
// router.get("/:id");
// router.patch("/:id");
// router.delete("/:");

export const eventRouter = router;
