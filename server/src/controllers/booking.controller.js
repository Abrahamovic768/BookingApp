import { z } from "zod";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { freeSlots } from "../lib/slots.js";
import { getTz, isValidDateStr, localDateOf } from "../utils/time.js";

export const createBookingSchema = z.object({
  serviceId: z.string().min(1),
  startTime: z.string().refine((s) => !Number.isNaN(Date.parse(s)), "must be an ISO date-time"),
});

export const statusSchema = z.object({
  status: z.enum(["confirmed", "cancelled", "completed"]),
});

// pending -> confirmed | cancelled ; confirmed -> completed | cancelled
const TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
};

export const getSlots = asyncHandler(async (req, res) => {
  const { serviceId, date } = req.query;
  if (!serviceId) throw new AppError("serviceId is required", 400);
  if (!date || !isValidDateStr(date)) throw new AppError("date must be YYYY-MM-DD", 400);

  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) throw new AppError("Service not found", 404);

  const slots = await freeSlots(service, date);
  res.json({
    timezone: getTz(),
    date,
    slots: slots.map((s) => ({ start: s.start.toISOString(), end: s.end.toISOString() })),
  });
});

export const createBooking = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.body.serviceId);
  if (!service || !service.isActive) throw new AppError("Service not found", 404);

  const start = new Date(req.body.startTime);
  // Never trust the client: the time must be one of the slots we would have offered.
  const free = await freeSlots(service, localDateOf(start));
  const slot = free.find((s) => s.start.getTime() === start.getTime());
  if (!slot) throw new AppError("That time slot is not available", 409);

  try {
    const booking = await Booking.create({
      customer: req.user._id,
      service: service._id,
      provider: service.provider,
      startTime: slot.start,
      endTime: slot.end,
    });
    res.status(201).json({ booking });
  } catch (err) {
    // Two people grabbed the same slot at once; the unique index let only one through.
    if (err.code === 11000) throw new AppError("That time slot was just taken", 409);
    throw err;
  }
});

export const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ customer: req.user._id })
    .populate("service", "name duration price")
    .populate("provider", "name")
    .sort("-startTime");
  res.json({ timezone: getTz(), bookings });
});

export const providerBookings = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { provider: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const bookings = await Booking.find(filter)
    .populate("service", "name duration price")
    .populate("customer", "name email")
    .sort("-startTime");
  res.json({ timezone: getTz(), bookings });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError("Booking not found", 404);

  const uid = String(req.user._id);
  const isAdmin = req.user.role === "admin";
  const isProvider = String(booking.provider) === uid;
  const isCustomer = String(booking.customer) === uid;
  if (!isAdmin && !isProvider && !isCustomer) throw new AppError("Forbidden", 403);

  const next = req.body.status;
  // Customers may only cancel their own booking.
  if (!isAdmin && !isProvider && next !== "cancelled") throw new AppError("Forbidden", 403);

  if (!(TRANSITIONS[booking.status] || []).includes(next)) {
    throw new AppError(`Cannot change a ${booking.status} booking to ${next}`, 409);
  }
  if (next === "completed" && booking.startTime > new Date()) {
    throw new AppError("Cannot complete a booking that hasn't started", 409);
  }

  booking.status = next;
  await booking.save();
  res.json({ booking });
});
