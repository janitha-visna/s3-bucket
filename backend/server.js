import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import { uploadToS3, listFromS3, downloadFromS3 } from "./s3Service.js";

// Initialize environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure Multer for memory storage (file buffer passed to S3)
const upload = multer({ storage: multer.memoryStorage() });

// --- ROUTES ---

// 📌 1. Upload File
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const fileKey = await uploadToS3(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    res.status(200).json({
      message: "File uploaded successfully",
      url: `/files/${fileKey}`,
      key: fileKey,
    });
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({ error: "Failed to upload file to storage." });
  }
});

// 📌 2. List Files
app.get("/files", async (req, res) => {
  try {
    const files = await listFromS3();
    res.status(200).json(files);
  } catch (error) {
    console.error("List Error:", error);
    res.status(500).json({ error: "Failed to retrieve file list." });
  }
});

// 📌 3. Download File
app.get("/files/:key", async (req, res) => {
  try {
    const fileKey = req.params.key;
    const { stream, contentType } = await downloadFromS3(fileKey);

    // Set headers to trigger a browser download
    res.setHeader("Content-Disposition", `attachment; filename="${fileKey}"`);
    res.setHeader("Content-Type", contentType || "application/octet-stream");

    // Pipe the S3 readable stream directly to the express response
    stream.pipe(res);
  } catch (error) {
    console.error("Download Error:", error);
    res.status(500).json({ error: "Failed to download file." });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(
    `🚀 Document Manager Backend running on http://localhost:${PORT}`
  );
});
