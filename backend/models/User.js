import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: String,
  email: { type: String, unique: true },
  password: String,
  squad: Number,
  batch: Number,
  role: {
    type: String,
    enum: ["employee", "admin"],
    default: "employee"
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);