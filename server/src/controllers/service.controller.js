import { z } from "zod";
import Service from "../models/Service.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwner } from "../middleware/ownership.js";

const fields = {
  name: z.string().min(2),
  description: z.string().max(500).optional(),
  duration: z.number().int().min(5).max(480),
  price: z.number().min(0),
};

export const createServiceSchema = z.object({
  ...fields,
  provider: z.string().optional(), // only used by admins
});

// provider can't be changed after creation; isActive lets owners hide/show a service
export const updateServiceSchema = z.object({ ...fields, isActive: z.boolean() }).partial();

export const listServices = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.provider) filter.provider = req.query.provider;
  const services = await Service.find(filter).populate("provider", "name").sort("-createdAt");
  res.json({ services });
});

export const myServices = asyncHandler(async (req, res) => {
  const services = await Service.find({ provider: req.user._id }).sort("-createdAt");
  res.json({ services });
});

export const getService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id).populate("provider", "name");
  if (!service || !service.isActive) throw new AppError("Service not found", 404);
  res.json({ service });
});

export const createService = asyncHandler(async (req, res) => {
  const { provider, ...data } = req.body;
  let owner = req.user._id;
  if (req.user.role === "admin") {
    if (!provider) throw new AppError("provider is required for admins", 400);
    owner = provider;
  }
  const service = await Service.create({ ...data, provider: owner });
  res.status(201).json({ service });
});

export const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  assertOwner(service, req.user);
  Object.assign(service, req.body);
  await service.save();
  res.json({ service });
});

// Soft delete: future bookings will reference services, so we deactivate instead.
export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  assertOwner(service, req.user);
  service.isActive = false;
  await service.save();
  res.json({ message: "Service deactivated" });
});
