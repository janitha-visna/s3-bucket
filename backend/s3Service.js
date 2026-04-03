import {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import dotenv from "dotenv";

dotenv.config();

// Configure the AWS S3 Client for Railway Buckets
const s3Client = new S3Client({
  region: process.env.S3_REGION || "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY,
    secretAccessKey: process.env.S3_SECRET_KEY,
  },
  // Required for S3-compatible storage like Railway/MinIO
  forcePathStyle: true,
});

const BUCKET_NAME = process.env.S3_BUCKET;

/**
 * Uploads a file to S3
 * @param {Buffer} fileBuffer - The file data
 * @param {string} originalName - Original filename
 * @param {string} mimeType - The file's mime type
 * @returns {string} - The generated key used in S3
 */
export const uploadToS3 = async (fileBuffer, originalName, mimeType) => {
  // Generate a unique key using timestamp
  const key = `${Date.now()}-${originalName.replace(/\s+/g, "-")}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
  });

  await s3Client.send(command);
  return key;
};

/**
 * Lists all files inside the S3 bucket
 * @returns {Array} - Array of file objects mapped with essential data
 */
export const listFromS3 = async () => {
  const command = new ListObjectsV2Command({
    Bucket: BUCKET_NAME,
  });

  const response = await s3Client.send(command);

  // Map the AWS response to a cleaner format
  return (response.Contents || []).map((file) => ({
    name: file.Key,
    size: file.Size,
    lastModified: file.LastModified,
  }));
};

/**
 * Retrieves a file stream from S3 for downloading
 * @param {string} key - The S3 object key
 * @returns {Object} - Object containing the file stream and content type
 */
export const downloadFromS3 = async (key) => {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  const response = await s3Client.send(command);
  return {
    stream: response.Body,
    contentType: response.ContentType,
  };
};
