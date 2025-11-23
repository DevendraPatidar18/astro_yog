import express from "express";
import serverless from "serverless-http";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ------------------------------
// MongoDB Connection (Cached)
// ------------------------------
let isConnected = false;

async function connectDB() {
  if (isConnected) return;

  try {
    await mongoose.connect(process.env.MONGO_URL);
    isConnected = true;
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.log("❌ MongoDB Error:", err);
  }
}

// ------------------------------
// Contact Schema
// ------------------------------
const ContactSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    phone: String,
    birthDetails: String,
    message: String
  },
  { timestamps: true }
);

const Contact =
  mongoose.models.Contact || mongoose.model("Contact", ContactSchema);

// ------------------------------
// POST /contact
// ------------------------------
app.post("/contact", async (req, res) => {
  await connectDB();

  try {
    const { name, email, phone, birthDetails, message } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        success: false,
        error: "Name, Email, Phone & Message are required.",
      });
    }

    const contact = new Contact({
      name,
      email,
      phone,
      birthDetails,
      message,
    });

    await contact.save();

    res.json({
      success: true,
      message: "Message saved successfully!",
    });
  } catch (err) {
    console.log("❌ Error Saving Contact:", err);
    res.status(500).json({ error: "Server Error" });
  }
});

// ------------------------------
// GET /
// ------------------------------
app.get("/", async (req, res) => {
  res.send("Contact API Running on Vercel 🚀");
});

// ------------------------------
// Export as Serverless Function
// ------------------------------
export const handler = serverless(app);
