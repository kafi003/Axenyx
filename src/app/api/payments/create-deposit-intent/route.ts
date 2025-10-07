import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-09-30.clover",
})

// POST /api/payments/create-deposit-intent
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
    
    const { listingId, depositAmount } = await request.json()
    
    if (!listingId || !depositAmount) {
      return NextResponse.json(
        { error: "Listing ID and deposit amount are required" },
        { status: 400 }
      )
    }
    
    // Validate listing exists and is available
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      include: {
        seller: true
      }
    })
    
    if (!listing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      )
    }
    
    if (listing.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Listing is not available" },
        { status: 400 }
      )
    }
    
    if (listing.sellerId === user.id) {
      return NextResponse.json(
        { error: "Cannot purchase your own listing" },
        { status: 400 }
      )
    }
    
    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(depositAmount * 100), // Convert to cents
      currency: "usd",
      metadata: {
        listingId,
        buyerId: user.id,
        sellerId: listing.sellerId,
        type: "deposit"
      },
      description: `Deposit for ${listing.make} ${listing.model} ${listing.year}`,
      automatic_payment_methods: {
        enabled: true,
      },
    })
    
    // Create transaction record
    await prisma.transaction.create({
      data: {
        buyerId: user.id,
        sellerId: listing.sellerId,
        listingId,
        amount: listing.price,
        depositAmount: Math.round(depositAmount * 100),
        paymentIntentId: paymentIntent.id,
        status: "PENDING"
      }
    })
    
    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    })
  } catch (error) {
    console.error("Error creating payment intent:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}