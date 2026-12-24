import { Router } from "express";
import {
  listServices, myServices, getService, createService, updateService, deleteService,
  createServiceSchema, updateServiceSchema,
} from "../controllers/service.controller.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
const staff = [protect, requireRole("provider", "admin")];

router.get("/", listServices);
router.get("/mine", ...staff, myServices); // must stay above "/:id"
router.get("/:id", getService);

router.post("/", ...staff, validate(createServiceSchema), createService);
router.patch("/:id", ...staff, validate(updateServiceSchema), updateService);
router.delete("/:id", ...staff, deleteService);

export default router;
