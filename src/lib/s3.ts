import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import sharp from "sharp"

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
  }
})

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME!
const CLOUDFRONT_DOMAIN = process.env.AWS_CLOUDFRONT_DOMAIN

export interface UploadResult {
  key: string
  url: string
  cdnUrl?: string
}

export interface ImageProcessingOptions {
  width?: number
  height?: number
  quality?: number
  format?: "jpeg" | "png" | "webp"
}

/**
 * Generate a unique file key for S3
 */
export function generateFileKey(filename: string, folder: string = "uploads"): string {
  const timestamp = Date.now()
  const randomString = Math.random().toString(36).substring(2, 15)
  const extension = filename.split('.').pop()
  return `${folder}/${timestamp}-${randomString}.${extension}`
}

/**
 * Process and optimize image before upload
 */
export async function processImage(
  buffer: Buffer,
  options: ImageProcessingOptions = {}
): Promise<Buffer> {
  const {
    width = 1200,
    height = 800,
    quality = 80,
    format = "jpeg"
  } = options

  let sharpInstance = sharp(buffer)
    .resize(width, height, {
      fit: "inside",
      withoutEnlargement: true
    })

  switch (format) {
    case "jpeg":
      sharpInstance = sharpInstance.jpeg({ quality })
      break
    case "png":
      sharpInstance = sharpInstance.png({ quality })
      break
    case "webp":
      sharpInstance = sharpInstance.webp({ quality })
      break
  }

  return sharpInstance.toBuffer()
}

/**
 * Upload file to S3
 */
export async function uploadToS3(
  buffer: Buffer,
  key: string,
  contentType: string,
  metadata: Record<string, string> = {}
): Promise<UploadResult> {
  try {
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      Metadata: metadata,
      ACL: "public-read"
    })

    await s3Client.send(command)

    const url = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
    const cdnUrl = CLOUDFRONT_DOMAIN ? `https://${CLOUDFRONT_DOMAIN}/${key}` : undefined

    return {
      key,
      url,
      cdnUrl
    }
  } catch (error) {
    console.error("Error uploading to S3:", error)
    throw new Error("Failed to upload file")
  }
}

/**
 * Upload and process image
 */
export async function uploadImage(
  buffer: Buffer | File,
  filename: string,
  folder: string = "listings",
  processingOptions: ImageProcessingOptions = {}
): Promise<UploadResult> {
  let imageBuffer: Buffer

  if (buffer instanceof File) {
    imageBuffer = Buffer.from(await buffer.arrayBuffer())
  } else {
    imageBuffer = buffer
  }

  // Process image
  const processedBuffer = await processImage(imageBuffer, processingOptions)
  
  // Generate key
  const key = generateFileKey(filename, folder)
  
  // Upload to S3
  return uploadToS3(processedBuffer, key, "image/jpeg")
}

/**
 * Upload multiple images with different sizes
 */
export async function uploadMultipleImageSizes(
  buffer: Buffer,
  filename: string,
  folder: string = "listings"
): Promise<{
  original: UploadResult
  large: UploadResult
  medium: UploadResult
  thumbnail: UploadResult
}> {
  const baseKey = generateFileKey(filename, folder).replace(/\.[^/.]+$/, "")
  
  const [original, large, medium, thumbnail] = await Promise.all([
    // Original (optimized)
    processImage(buffer, { width: 1920, height: 1080, quality: 90 })
      .then(buf => uploadToS3(buf, `${baseKey}-original.jpeg`, "image/jpeg")),
    
    // Large
    processImage(buffer, { width: 1200, height: 800, quality: 85 })
      .then(buf => uploadToS3(buf, `${baseKey}-large.jpeg`, "image/jpeg")),
    
    // Medium
    processImage(buffer, { width: 600, height: 400, quality: 80 })
      .then(buf => uploadToS3(buf, `${baseKey}-medium.jpeg`, "image/jpeg")),
    
    // Thumbnail
    processImage(buffer, { width: 300, height: 200, quality: 75 })
      .then(buf => uploadToS3(buf, `${baseKey}-thumb.jpeg`, "image/jpeg"))
  ])

  return { original, large, medium, thumbnail }
}

/**
 * Delete file from S3
 */
export async function deleteFromS3(key: string): Promise<void> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key
    })

    await s3Client.send(command)
  } catch (error) {
    console.error("Error deleting from S3:", error)
    throw new Error("Failed to delete file")
  }
}

/**
 * Generate presigned URL for direct upload
 */
export async function generatePresignedUploadUrl(
  key: string,
  contentType: string,
  expiresIn: number = 3600
): Promise<string> {
  try {
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
      ACL: "public-read"
    })

    return await getSignedUrl(s3Client, command, { expiresIn })
  } catch (error) {
    console.error("Error generating presigned URL:", error)
    throw new Error("Failed to generate upload URL")
  }
}

/**
 * Get file from S3
 */
export async function getFromS3(key: string): Promise<Buffer> {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key
    })

    const response = await s3Client.send(command)
    
    if (!response.Body) {
      throw new Error("No file body returned")
    }

    // Convert stream to buffer
    const chunks: Buffer[] = []
    const stream = response.Body as any
    
    return new Promise((resolve, reject) => {
      stream.on('data', (chunk: Buffer) => chunks.push(chunk))
      stream.on('error', reject)
      stream.on('end', () => resolve(Buffer.concat(chunks)))
    })
  } catch (error) {
    console.error("Error getting from S3:", error)
    throw new Error("Failed to get file")
  }
}

/**
 * Get public URL for S3 object
 */
export function getS3PublicUrl(key: string): string {
  if (CLOUDFRONT_DOMAIN) {
    return `https://${CLOUDFRONT_DOMAIN}/${key}`
  }
  return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
}