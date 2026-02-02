import express from "express";
import PandingPasscode from "../models/PandingPasscode.js";

const router = express.Router();

// ✅ Create a new pending passcode
router.post("/create", async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ message: "Code is required" });
    }

    const newCode = new PandingPasscode({ code });
    await newCode.save();

    res.json({ message: "Pending passcode created", code: newCode });
  } catch (err) {
    res.status(500).json({ message: "Error creating passcode", error: err.message });
  }
});

// ✅ Validate pending passcode
router.post("/validate", async (req, res) => {
  try {
    const { code } = req.body;

    const found = await PandingPasscode.findOne({ code });
    if (!found) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    res.json({ message: "Passcode valid", valid: true });
  } catch (err) {
    res.status(500).json({ message: "Error validating code", error: err.message });
  }
});

export default router;
