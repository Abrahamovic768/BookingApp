import { Router } from "express";
import {
  getSlots, createBooking, myBookings, providerBookings, updateStatus,
  createBookingSchema, statusSchema,
} from "../controllers/booking.controller.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/slots", getSlots); // public: ?serviceId=...&date=YYYY-MM-DD

router.post("/", protect, requireRole("customer"), validate(createBookingSchema), createBooking);
router.get("/mine", protect, myBookings);
router.get("/provider", protect, requireRole("provider", "admin"), providerBookings);
router.patch("/:id/status", protect, validate(statusSchema), updateStatus);

export default router;
