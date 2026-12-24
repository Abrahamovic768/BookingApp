import { z } from "zod";
import Availability from "../models/Availability.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwner } from "../middleware/ownership.js";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "must be HH:mm (24h)");

const base = z.object({
  weekday: z.number().int().min(0).max(6),
  startTime: time,
  endTime: time,
  provider: z.string().optional(), // only used by admins
});

export const createAvailabilitySchema = base;
export const updateAvailabilitySchema = base.omit({ provider: true }).partial();

// "HH:mm" strings compare correctly as text because they are zero-padded.
async function assertValidWindow({ provider, weekday, startTime, endTime, excludeId }) {
  if (startTime >= endTime) throw new AppError("endTime must be after startTime", 400);

  const overlap = await Availability.findOne({
    provider,
    weekday,
    _id: { $ne: excludeId },
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  });
  if (overlap) throw new AppError("This window overlaps an existing one", 409);
}

export const providerAvailability = asyncHandler(async (req, res) => {
  const availability = await Availability.find({ provider: req.params.providerId }).sort("weekday startTime");
  res.json({ availability });
});

export const myAvailability = asyncHandler(async (req, res) => {
  const availability = await Availability.find({ provider: req.user._id }).sort("weekday startTime");
  res.json({ availability });
});

export const createAvailability = asyncHandler(async (req, res) => {
  const { provider, ...data } = req.body;
  let owner = req.user._id;
  if (req.user.role === "admin") {
    if (!provider) throw new AppError("provider is required for admins", 400);
    owner = provider;
  }
  await assertValidWindow({ provider: owner, ...data });
  const availability = await Availability.create({ ...data, provider: owner });
  res.status(201).json({ availability });
});

export const updateAvailability = asyncHandler(async (req, res) => {
  const doc = await Availability.findById(req.params.id);
  assertOwner(doc, req.user);

  const merged = {
    weekday: req.body.weekday ?? doc.weekday,
    startTime: req.body.startTime ?? doc.startTime,
    endTime: req.body.endTime ?? doc.endTime,
  };
  await assertValidWindow({ provider: doc.provider, excludeId: doc._id, ...merged });

  Object.assign(doc, merged);
  await doc.save();
  res.json({ availability: doc });
});

export const deleteAvailability = asyncHandler(async (req, res) => {
  const doc = await Availability.findById(req.params.id);
  assertOwner(doc, req.user);
  await doc.deleteOne();
  res.json({ message: "Availability removed" });
});
