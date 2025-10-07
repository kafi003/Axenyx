import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// POST /api/messages - Send a message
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
    
    const { toUserId, listingId, content } = await request.json()
    
    if (!toUserId || !content) {
      return NextResponse.json(
        { error: "Recipient and content are required" },
        { status: 400 }
      )
    }
    
    // Validate recipient exists
    const recipient = await prisma.user.findUnique({
      where: { id: toUserId }
    })
    
    if (!recipient) {
      return NextResponse.json(
        { error: "Recipient not found" },
        { status: 404 }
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
    }
    
    // Create message
    const message = await prisma.message.create({
      data: {
        fromUserId: user.id,
        toUserId,
        listingId,
        content
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            image: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            image: true
          }
        },
        listing: {
          select: {
            id: true,
            title: true,
            make: true,
            model: true,
            year: true,
            images: {
              where: { isPrimary: true },
              take: 1
            }
          }
        }
      }
    })
    
    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    console.error("Error sending message:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/messages - Get user's messages
export async function GET(request: NextRequest) {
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
    
    const { searchParams } = new URL(request.url)
    const conversationWith = searchParams.get("with")
    const listingId = searchParams.get("listingId")
    
    let whereCondition: any = {
      OR: [
        { fromUserId: user.id },
        { toUserId: user.id }
      ]
    }
    
    if (conversationWith) {
      whereCondition = {
        OR: [
          { fromUserId: user.id, toUserId: conversationWith },
          { fromUserId: conversationWith, toUserId: user.id }
        ]
      }
    }
    
    if (listingId) {
      whereCondition.listingId = listingId
    }
    
    const messages = await prisma.message.findMany({
      where: whereCondition,
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            image: true
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
            image: true
          }
        },
        listing: {
          select: {
            id: true,
            title: true,
            make: true,
            model: true,
            year: true,
            images: {
              where: { isPrimary: true },
              take: 1
            }
          }
        }
      },
      orderBy: { createdAt: "asc" }
    })
    
    // Mark messages as read
    if (conversationWith) {
      await prisma.message.updateMany({
        where: {
          fromUserId: conversationWith,
          toUserId: user.id,
          read: false
        },
        data: { read: true }
      })
    }
    
    return NextResponse.json(messages)
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}