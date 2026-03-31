import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import dotenv from "dotenv";
import twilio from 'twilio';

dotenv.config();

// Configure Cloudinary
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.warn("Cloudinary environment variables are missing! Please set them in the Settings menu.");
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Cloudinary upload endpoint
  app.post("/api/upload", (req, res, next) => {
    console.log(`[API] POST /api/upload - ${new Date().toISOString()}`);
    next();
  }, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        console.error("[API] No file uploaded in request");
        return res.status(400).json({ error: "No file uploaded" });
      }

      console.log(`[API] Uploading file: ${req.file.originalname} (${req.file.size} bytes)`);

      // Convert buffer to base64
      const b64 = Buffer.from(req.file.buffer).toString("base64");
      const dataURI = "data:" + req.file.mimetype + ";base64," + b64;

      const result = await cloudinary.uploader.upload(dataURI, {
        resource_type: "auto",
        folder: "hostel-ease",
      });

      console.log(`[API] Upload successful: ${result.secure_url}`);
      res.json({ url: result.secure_url });
    } catch (error: any) {
      console.error("[API] Cloudinary upload error:", error);
      res.status(500).json({ error: error.message || "Upload failed" });
    }
  });

  // Mock WhatsApp notification endpoint
  // app.post("/api/notify-warden", (req, res) => {
  //   const { wardenMobile, complaintDetails } = req.body;
  //   console.log(`[WHATSAPP MOCK] Sending notification to ${wardenMobile}`);
  //   console.log(`[WHATSAPP MOCK] Message: New complaint filed - ${complaintDetails}`);
    
  //   // In a real app, you'd use Twilio or a similar service here.
  //   // Example:
  //   // const client = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
  //   // client.messages.create({ from: 'whatsapp:+14155238886', to: `whatsapp:${wardenMobile}`, body: ... });

  //   res.json({ success: true, message: "Notification sent (mock)" });
  // });

  // Real Twilio WhatsApp notification endpoint
  app.post("/api/notify-warden", async (req, res) => {
    const { wardenMobile, complaintDetails } = req.body;
    
    const accountSid = process.env.TWILIO_SID; 
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    
    if (!accountSid || !authToken) {
      console.log(`[WHATSAPP MOCK] Keys missing. Message: New complaint - ${complaintDetails}`);
      return res.json({ success: true, message: "Notification logged locally (API keys missing)" });
    }
  
    const client = twilio(accountSid, authToken);
  
    try {
      const message = await client.messages.create({
        from: 'whatsapp:+14155238886', 
        body: `HostelEase Alert: ${complaintDetails}`,
        to: `whatsapp:${wardenMobile}`
      });
      
      console.log(`[WHATSAPP] Sent successfully: ${message.sid}`);
      res.json({ success: true, message: "WhatsApp sent" });
    } catch (error: any) {
      console.error("[WHATSAPP ERROR]", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global error handler
  app.use((err: any, req: any, res: any, next: any) => {
    console.error("[SERVER ERROR]", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal Server Error",
    });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
