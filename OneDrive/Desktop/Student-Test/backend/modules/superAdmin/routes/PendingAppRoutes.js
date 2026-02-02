import express from "express";
import Pending from "../models/Pending.js";

const router = express.Router();

// ✅ Get all pending users
router.get("/pending", async (req, res) => {
  try {
    const users = await Pending.find({ status: "pending" });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ✅ Approve user
router.put("/approve/:id", async (req, res) => {
  try {
    const updatedUser = await Pending.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: "Error approving user", error: err.message });
  }
});

// ✅ Reject user
router.put("/reject/:id", async (req, res) => {
  try {
    const updatedUser = await Pending.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: "Error rejecting user", error: err.message });
  }
});

export default router;
