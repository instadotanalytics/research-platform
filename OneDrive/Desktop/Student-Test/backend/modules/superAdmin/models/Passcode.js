import mongoose from "mongoose";

const passcodeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, enum: ["Admin", "Staff"], default: "Staff" },
  status: { type: String, enum: ["Active", "Used", "Expired"], default: "Active" },
  created: { type: Date, default: Date.now },
  expires: { type: Date, required: true },
  used: { type: Date }
}, { timestamps: true });

export default mongoose.model("Passcode", passcodeSchema);
