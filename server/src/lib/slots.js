import Availability from "../models/Availability.js";
import Booking from "../models/Booking.js";
import { getTz, weekdayOf, zonedToUtc } from "../utils/time.js";

// Every future slot the provider's availability allows for this service on a date.
export async function generateSlots(service, dateStr) {
  const tz = getTz();
  const windows = await Availability.find({
    provider: service.provider,
    weekday: weekdayOf(dateStr),
  }).sort("startTime");

  const stepMs = service.duration * 60_000;
  const now = Date.now();
  const slots = [];

  for (const w of windows) {
    const winStart = zonedToUtc(dateStr, w.startTime, tz).getTime();
    const winEnd = zonedToUtc(dateStr, w.endTime, tz).getTime();
    for (let s = winStart; s + stepMs <= winEnd; s += stepMs) {
      if (s > now) slots.push({ start: new Date(s), end: new Date(s + stepMs) });
    }
  }
  return slots;
}

// Same, minus anything overlapping an active booking.
export async function freeSlots(service, dateStr) {
  const slots = await generateSlots(service, dateStr);
  if (!slots.length) return [];

  const first = slots[0].start;
  const last = slots[slots.length - 1].end;
  const booked = await Booking.find({
    provider: service.provider,
    holdsSlot: true,
    startTime: { $lt: last },
    endTime: { $gt: first },
  }).select("startTime endTime");

  return slots.filter((s) => !booked.some((b) => b.startTime < s.end && b.endTime > s.start));
}
