import Passcode from "../models/Passcode.js";

// 🔹 Get all passcodes
export const getPasscodes = async (req, res) => {
  console.log("api hit .......")
  try {
    const passcodes = await Passcode.find().sort({ created: -1 });
    res.json(passcodes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Create a new passcode
export const createPasscode = async (req, res) => {

  console.log("api hit ok.........")
  try {
    const { name, email, role } = req.body;
    console.log("reqbody :",req.body)

    const passcode = new Passcode({
      name,
      email,
      role,
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 din baad expire
    });

    await passcode.save();
    res.status(201).json(passcode);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Delete passcode
export const deletePasscode = async (req, res) => {
  try {
    await Passcode.findByIdAndDelete(req.params.id);
    res.json({ message: "Passcode deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔹 Mark passcode as used
export const markPasscodeUsed = async (req, res) => {
  try {
    const passcode = await Passcode.findById(req.params.id);
    if (!passcode) return res.status(404).json({ message: "Passcode not found" });

    passcode.status = "Used";
    passcode.used = new Date();
    await passcode.save();

    res.json(passcode);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
