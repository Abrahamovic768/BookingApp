import { Router } from "express";
import {
  providerAvailability, myAvailability, createAvailability, updateAvailability, deleteAvailability,
  createAvailabilitySchema, updateAvailabilitySchema,
} from "../controllers/availability.controller.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
const staff = [protect, requireRole("provider", "admin")];

router.get("/mine", ...staff, myAvailability);
router.get("/provider/:providerId", providerAvailability); // public: customers need it for slots

router.post("/", ...staff, validate(createAvailabilitySchema), createAvailability);
router.patch("/:id", ...staff, validate(updateAvailabilitySchema), updateAvailability);
router.delete("/:id", ...staff, deleteAvailability);

export default router;
