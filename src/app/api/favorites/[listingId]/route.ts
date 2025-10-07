import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// DELETE /api/favorites/[listingId] - Remove listing from favorites
export async function DELETE(
  request: NextRequest,
  { params }: { params: { listingId: string } }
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
    
    const listingId = params.listingId
    
    // Check if favorite exists
    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_listingId: {
          userId: user.id,
          listingId
        }
      }
    })
    
    if (!favorite) {
      return NextResponse.json(
        { error: "Favorite not found" },
        { status: 404 }
      )
    }
    
    // Delete favorite
    await prisma.favorite.delete({
      where: {
        userId_listingId: {
          userId: user.id,
          listingId
        }
      }
    })
    
    return NextResponse.json(
      { message: "Listing removed from favorites" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Error removing favorite:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}