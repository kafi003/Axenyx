import { authOptions } from "@/lib/auth"
import { decodeVINWithCache, getManufacturerFromVIN, getYearFromVIN, validateVIN } from "@/lib/vin-decoder"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// POST /api/vin/decode - Decode a full VIN
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }
    
    const { vin } = await request.json()
    
    if (!vin) {
      return NextResponse.json(
        { error: "VIN is required" },
        { status: 400 }
      )
    }

    try {
      const vinData = await decodeVINWithCache(vin)
      
      return NextResponse.json({
        success: true,
        data: vinData
      })
      
    } catch (error) {
      return NextResponse.json(
        { 
          success: false,
          error: error instanceof Error ? error.message : "Failed to decode VIN" 
        },
        { status: 400 }
      )
    }
    
  } catch (error) {
    console.error("VIN decode API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/vin/decode - Validate VIN or get partial info
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const vin = searchParams.get("vin")
    const action = searchParams.get("action") || "validate"
    
    if (!vin) {
      return NextResponse.json(
        { error: "VIN parameter is required" },
        { status: 400 }
      )
    }

    const validation = validateVIN(vin)
    
    if (action === "validate") {
      return NextResponse.json({
        isValid: validation.isValid,
        vin: validation.cleanVin,
        errors: validation.errors
      })
    }
    
    if (action === "quick") {
      if (!validation.isValid) {
        return NextResponse.json({
          isValid: false,
          errors: validation.errors
        })
      }
      
      const cleanVin = validation.cleanVin!
      
      return NextResponse.json({
        isValid: true,
        vin: cleanVin,
        year: getYearFromVIN(cleanVin),
        manufacturer: getManufacturerFromVIN(cleanVin),
        note: "Quick decode - use POST for full vehicle details"
      })
    }
    
    return NextResponse.json(
      { error: "Invalid action. Use 'validate' or 'quick'" },
      { status: 400 }
    )
    
  } catch (error) {
    console.error("VIN validation API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}