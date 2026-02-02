import express from "express";
import { getPasscodes, createPasscode, deletePasscode, markPasscodeUsed } from "../controllers/passcodeController.js";
//import { protect, isSuperAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// SuperAdmin only routes
router.get("/", getPasscodes);
router.post("/", createPasscode);
router.delete("/:id", deletePasscode);
router.put("/:id/use",markPasscodeUsed);

export default router;
