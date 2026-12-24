import mongoose from "mongoose";

export const STATUSES = ["pending", "confirmed", "cancelled", "completed"];

const bookingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    status: { type: String, enum: STATUSES, default: "pending" },
    // true while the booking occupies its slot (pending/confirmed). Kept as a plain
    // boolean so the unique index below works on any MongoDB version.
    holdsSlot: { type: Boolean, default: true },
  },
  { timestamps: true }
);

bookingSchema.pre("validate", function () {
  this.holdsSlot = this.status === "pending" || this.status === "confirmed";
});

// Database-level guarantee: one active booking per provider per start time.
bookingSchema.index(
  { provider: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { holdsSlot: true } }
);
bookingSchema.index({ customer: 1, startTime: -1 });

export default mongoose.model("Booking", bookingSchema);
