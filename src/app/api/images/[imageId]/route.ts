import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// PUT /api/images/[imageId] - Update image properties
export async function PUT(
  request: NextRequest,
  { params }: { params: { imageId: string } }
) {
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
    
    const imageId = params.imageId
    const { isPrimary, displayOrder } = await request.json()
    
    // Get image record
    const imageRecord = await prisma.listingImage.findUnique({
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
        { error: "You don't have permission to update this image" },
        { status: 403 }
      )
    }
    
    // Handle primary image change
    if (isPrimary !== undefined && isPrimary) {
      // First, unset current primary image
      await prisma.listingImage.updateMany({
        where: {
          listingId: imageRecord.listingId,
          isPrimary: true
        },
        data: { isPrimary: false }
      })
    }
    
    // Update image
    const updatedImage = await prisma.listingImage.update({
      where: { id: imageId },
      data: {
        ...(isPrimary !== undefined && { isPrimary }),
        ...(displayOrder !== undefined && { displayOrder })
      }
    })
    
    return NextResponse.json(updatedImage)
    
  } catch (error) {
    console.error("Error updating image:", error)
    return NextResponse.json(
      { error: "Failed to update image" },
      { status: 500 }
    )
  }
}

// DELETE /api/images/[imageId] - Delete specific image
export async function DELETE(
  request: NextRequest,
  { params }: { params: { imageId: string } }
) {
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
    
    const imageId = params.imageId
    
    // Get image record
    const imageRecord = await prisma.listingImage.findUnique({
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
    
    // Delete from S3 (import deleteFromS3 from lib/s3)
    try {
      const { deleteFromS3 } = await import("@/lib/s3")
      
      if (imageRecord.key) {
        await deleteFromS3(imageRecord.key)
        
        // Also delete size variants
        const baseKey = imageRecord.key.replace(/\.[^/.]+$/, "")
        const variants = ["-large.jpeg", "-medium.jpeg", "-thumb.jpeg"]
        
        await Promise.all(
          variants.map(variant => 
            deleteFromS3(baseKey + variant).catch(console.error)
          )
        )
      }
    } catch (error) {
      console.error("Error deleting from S3:", error)
      // Continue with database deletion
    }
    
    // Delete from database
    await prisma.listingImage.delete({
      where: { id: imageId }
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
    
    return NextResponse.json({ message: "Image deleted successfully" })
    
  } catch (error) {
    console.error("Error deleting image:", error)
    return NextResponse.json(
      { error: "Failed to delete image" },
      { status: 500 }
    )
  }
}