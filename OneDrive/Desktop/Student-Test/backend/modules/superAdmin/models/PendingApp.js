import mongoose from "mongoose";

const PendingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  mobile: { type: String },
  role: { type: String, default: "user" },
  loginMethod: { type: String, default: "email" },
  socialProvider: { type: String, default: "none" },
  status: { type: String, enum: ["pending", "approved"], default: "pending" },
  date: { type: Date, default: Date.now },
});

export default mongoose.model("Pending", PendingSchema);