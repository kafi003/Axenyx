import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { deleteFromS3, uploadMultipleImageSizes } from "@/lib/s3"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// POST /api/images/upload - Upload images for listings
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }
    
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }
    
    // Get form data
    const formData = await request.formData()
    const files = formData.getAll("images") as File[]
    const listingId = formData.get("listingId") as string
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "No images provided" },
        { status: 400 }
      )
    }
    
    // Validate file types and sizes
    const maxSize = 10 * 1024 * 1024 // 10MB
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.type}. Allowed types: ${allowedTypes.join(", ")}` },
          { status: 400 }
        )
      }
      
      if (file.size > maxSize) {
        return NextResponse.json(
          { error: `File too large: ${file.name}. Max size: 10MB` },
          { status: 400 }
        )
      }
    }
    
    // Validate listing if provided
    let listing = null
    if (listingId) {
      listing = await prisma.listing.findUnique({
        where: { id: listingId }
      })
      
      if (!listing) {
        return NextResponse.json(
          { error: "Listing not found" },
          { status: 404 }
        )
      }
      
      // Check if user owns the listing
      if (listing.sellerId !== user.id) {
        return NextResponse.json(
          { error: "You don't have permission to upload images for this listing" },
          { status: 403 }
        )
      }
    }
    
    // Upload images
    const uploadPromises = files.map(async (file, index) => {
      const buffer = Buffer.from(await file.arrayBuffer())
      const filename = file.name || `image-${index + 1}.jpg`
      
      // Upload multiple sizes
      const uploadResults = await uploadMultipleImageSizes(buffer, filename, "listings")
      
      // Create image record in database
      let imageRecord = null
      if (listingId && listing) {
        // Get current image count for ordering
        const imageCount = await prisma.listingImage.count({
          where: { listingId }
        })
        
        imageRecord = await prisma.listingImage.create({
          data: {
            listingId,
            url: uploadResults.original.cdnUrl || uploadResults.original.url,
            key: uploadResults.original.key,
            isPrimary: imageCount === 0, // First image is primary
            displayOrder: imageCount,
            sizes: {
              original: uploadResults.original.cdnUrl || uploadResults.original.url,
              large: uploadResults.large.cdnUrl || uploadResults.large.url,
              medium: uploadResults.medium.cdnUrl || uploadResults.medium.url,
              thumbnail: uploadResults.thumbnail.cdnUrl || uploadResults.thumbnail.url
            }
          }
        })
      }
      
      return {
        uploadResults,
        imageRecord,
        filename: file.name
      }
    })
    
    const results = await Promise.all(uploadPromises)
    
    return NextResponse.json({
      message: "Images uploaded successfully",
      images: results,
      count: results.length
    }, { status: 201 })
    
  } catch (error) {
    console.error("Error uploading images:", error)
    return NextResponse.json(
      { error: "Failed to upload images" },
      { status: 500 }
    )
  }
}

// DELETE /api/images/upload - Delete image
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }
    
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }
    
    const { imageId, key } = await request.json()
    
    if (!imageId && !key) {
      return NextResponse.json(
        { error: "Image ID or S3 key is required" },
        { status: 400 }
      )
    }
    
    // If imageId provided, get the image record
    let imageRecord = null
    if (imageId) {
      imageRecord = await prisma.listingImage.findUnique({
        where: { id: imageId },
        include: { listing: true }
      })
      
      if (!imageRecord) {
        return NextResponse.json(
          { error: "Image not found" },
          { status: 404 }
        )
      }
      
      // Check permission
      if (imageRecord.listing.sellerId !== user.id) {
        return NextResponse.json(
          { error: "You don't have permission to delete this image" },
          { status: 403 }
        )
      }
    }
    
    // Delete from S3
    const s3Key = key || imageRecord?.key
    if (s3Key) {
      try {
        await deleteFromS3(s3Key)
        
        // Also delete all size variants
        const baseKey = s3Key.replace(/\.[^/.]+$/, "")
        const variants = ["-large.jpeg", "-medium.jpeg", "-thumb.jpeg"]
        
        await Promise.all(
          variants.map(variant => 
            deleteFromS3(baseKey + variant).catch(console.error)
          )
        )
      } catch (error) {
        console.error("Error deleting from S3:", error)
        // Continue with database deletion even if S3 fails
      }
    }
    
    // Delete from database
    if (imageRecord) {
      await prisma.listingImage.delete({
        where: { id: imageRecord.id }
      })
      
      // If this was the primary image, set another image as primary
      if (imageRecord.isPrimary) {
        const nextImage = await prisma.listingImage.findFirst({
          where: { listingId: imageRecord.listingId },
          orderBy: { displayOrder: "asc" }
        })
        
        if (nextImage) {
          await prisma.listingImage.update({
            where: { id: nextImage.id },
            data: { isPrimary: true }
          })
        }
      }
    }
    
    return NextResponse.json({ message: "Image deleted successfully" })
    
  } catch (error) {
    console.error("Error deleting image:", error)
    return NextResponse.json(
      { error: "Failed to delete image" },
      { status: 500 }
    )
  }
}