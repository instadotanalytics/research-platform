import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import superAdminModule from "./modules/superAdmin/index.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connect
mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/adminDB")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("❌ MongoDB Error:", err));

// Load Super Admin Module
superAdminModule(app);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
