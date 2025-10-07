import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateFileKey, generatePresignedUploadUrl } from "@/lib/s3"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// POST /api/images/presigned-url - Generate presigned upload URL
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
    
    const { filename, contentType, listingId } = await request.json()
    
    if (!filename || !contentType) {
      return NextResponse.json(
        { error: "Filename and content type are required" },
        { status: 400 }
      )
    }
    
    // Validate content type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(contentType)) {
      return NextResponse.json(
        { error: `Invalid content type: ${contentType}. Allowed types: ${allowedTypes.join(", ")}` },
        { status: 400 }
      )
    }
    
    // Validate listing if provided
    if (listingId) {
      const listing = await prisma.listing.findUnique({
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
    
    // Generate file key
    const key = generateFileKey(filename, "listings")
    
    // Generate presigned URL (valid for 1 hour)
    const uploadUrl = await generatePresignedUploadUrl(
      key,
      contentType,
      3600 // 1 hour
    )
    
    return NextResponse.json({
      uploadUrl,
      key,
      filename,
      contentType
    })
    
  } catch (error) {
    console.error("Error generating presigned URL:", error)
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    )
  }
}