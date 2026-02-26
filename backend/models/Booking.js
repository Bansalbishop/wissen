import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: { type: Date, required: true },
  type: { type: String, enum: ["confirmed", "buffer"] },
  status: { type: String, default: "active" }
}, { timestamps: true });

bookingSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model("Booking", bookingSchema);