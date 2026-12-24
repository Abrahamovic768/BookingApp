import mongoose from "mongoose";

// One document = one working window, e.g. Monday 09:00-12:00.
// A provider can have several windows per weekday (e.g. morning + afternoon).
const availabilitySchema = new mongoose.Schema(
  {
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    weekday: { type: Number, required: true, min: 0, max: 6 }, // 0 = Sunday
    startTime: { type: String, required: true }, // "HH:mm"
    endTime: { type: String, required: true }, // "HH:mm"
  },
  { timestamps: true }
);

export default mongoose.model("Availability", availabilitySchema);
