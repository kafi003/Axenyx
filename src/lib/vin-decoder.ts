// VIN Decoder utility using NHTSA API and other sources

export interface VINData {
  vin: string
  make: string
  model: string
  year: number
  bodyType: string
  engineSize?: string
  fuelType?: string
  transmission?: string
  drivetrain?: string
  manufacturer: string
  plantCountry?: string
  vehicleType?: string
  errors?: string[]
  source: "nhtsa" | "manual" | "cached"
}

export interface VINValidationResult {
  isValid: boolean
  cleanVin?: string
  errors: string[]
}

/**
 * Validate VIN format and checksum
 */
export function validateVIN(vin: string): VINValidationResult {
  if (!vin || typeof vin !== "string") {
    return {
      isValid: false,
      errors: ["VIN is required"]
    }
  }

  // Clean the VIN
  const cleanVin = vin.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, "")
  
  if (cleanVin.length !== 17) {
    return {
      isValid: false,
      errors: ["VIN must be exactly 17 characters"]
    }
  }

  // Check for invalid characters (I, O, Q are not allowed)
  if (/[IOQ]/.test(cleanVin)) {
    return {
      isValid: false,
      errors: ["VIN cannot contain letters I, O, or Q"]
    }
  }

  // Validate check digit (9th position)
  const isValidChecksum = validateVINChecksum(cleanVin)
  if (!isValidChecksum) {
    return {
      isValid: false,
      errors: ["Invalid VIN checksum"]
    }
  }

  return {
    isValid: true,
    cleanVin,
    errors: []
  }
}

/**
 * Validate VIN checksum using the standard algorithm
 */
function validateVINChecksum(vin: string): boolean {
  const values: { [key: string]: number } = {
    "A": 1, "B": 2, "C": 3, "D": 4, "E": 5, "F": 6, "G": 7, "H": 8,
    "J": 1, "K": 2, "L": 3, "M": 4, "N": 5, "P": 7, "R": 9,
    "S": 2, "T": 3, "U": 4, "V": 5, "W": 6, "X": 7, "Y": 8, "Z": 9,
    "0": 0, "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9
  }

  const weights = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2]
  let sum = 0

  for (let i = 0; i < 17; i++) {
    if (i === 8) continue // Skip check digit position
    sum += values[vin[i]] * weights[i]
  }

  const checkDigit = sum % 11
  const expectedCheckDigit = checkDigit === 10 ? "X" : checkDigit.toString()
  
  return vin[8] === expectedCheckDigit
}

/**
 * Decode VIN using NHTSA API
 */
export async function decodeVINFromNHTSA(vin: string): Promise<VINData> {
  const validation = validateVIN(vin)
  if (!validation.isValid) {
    throw new Error(`Invalid VIN: ${validation.errors.join(", ")}`)
  }

  const cleanVin = validation.cleanVin!
  
  try {
    const response = await fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/${cleanVin}?format=json`
    )

    if (!response.ok) {
      throw new Error(`NHTSA API error: ${response.status}`)
    }

    const data = await response.json()
    
    if (!data.Results || data.Results.length === 0) {
      throw new Error("No VIN data found")
    }

    // Parse the results
    const results = data.Results
    const vinData: Partial<VINData> = {
      vin: cleanVin,
      source: "nhtsa",
      errors: []
    }

    // Extract key information
    for (const result of results) {
      const { Variable, Value } = result
      
      if (!Value || Value === "Not Applicable" || Value === "") continue

      switch (Variable) {
        case "Make":
          vinData.make = Value
          break
        case "Model":
          vinData.model = Value
          break
        case "Model Year":
          vinData.year = parseInt(Value)
          break
        case "Body Class":
          vinData.bodyType = Value
          break
        case "Engine Number of Cylinders":
          vinData.engineSize = `${Value} cylinder`
          break
        case "Fuel Type - Primary":
          vinData.fuelType = normalizeFuelType(Value)
          break
        case "Transmission Style":
          vinData.transmission = normalizeTransmission(Value)
          break
        case "Drive Type":
          vinData.drivetrain = Value
          break
        case "Manufacturer Name":
          vinData.manufacturer = Value
          break
        case "Plant Country":
          vinData.plantCountry = Value
          break
        case "Vehicle Type":
          vinData.vehicleType = Value
          break
      }
    }

    // Validate required fields
    if (!vinData.make || !vinData.model || !vinData.year) {
      const missing = []
      if (!vinData.make) missing.push("make")
      if (!vinData.model) missing.push("model")
      if (!vinData.year) missing.push("year")
      
      vinData.errors = [`Missing required fields: ${missing.join(", ")}`]
    }

    return vinData as VINData
    
  } catch (error) {
    console.error("NHTSA VIN decode error:", error)
    throw new Error(`Failed to decode VIN: ${error}`)
  }
}

/**
 * Normalize fuel type values
 */
function normalizeFuelType(value: string): string {
  const fuelTypeMap: { [key: string]: string } = {
    "Gasoline": "Gasoline",
    "Diesel": "Diesel",
    "Electric": "Electric",
    "Hybrid": "Hybrid",
    "Plug-in Hybrid": "Plug-in Hybrid",
    "Flexible Fuel": "Flex Fuel",
    "Compressed Natural Gas": "CNG",
    "Liquefied Petroleum Gas": "LPG"
  }

  return fuelTypeMap[value] || value
}

/**
 * Normalize transmission values
 */
function normalizeTransmission(value: string): string {
  const transmissionMap: { [key: string]: string } = {
    "Manual": "Manual",
    "Automatic": "Automatic",
    "Continuously Variable": "CVT",
    "Automated Manual": "Automated Manual"
  }

  return transmissionMap[value] || value
}

/**
 * Extract year from VIN (10th position)
 */
export function getYearFromVIN(vin: string): number | null {
  const validation = validateVIN(vin)
  if (!validation.isValid) return null

  const cleanVin = validation.cleanVin!
  const yearChar = cleanVin[9] // 10th position (0-indexed)
  
  // Year encoding table
  const yearMap: { [key: string]: number } = {
    "A": 2010, "B": 2011, "C": 2012, "D": 2013, "E": 2014, "F": 2015, 
    "G": 2016, "H": 2017, "J": 2018, "K": 2019, "L": 2020, "M": 2021,
    "N": 2022, "P": 2023, "R": 2024, "S": 2025, "T": 2026, "U": 2027,
    "V": 2028, "W": 2029, "X": 2030, "Y": 2031, "Z": 2032,
    "1": 2031, "2": 2032, "3": 2033, "4": 2034, "5": 2035,
    "6": 2036, "7": 2037, "8": 2038, "9": 2039
  }

  return yearMap[yearChar] || null
}

/**
 * Get manufacturer from VIN (World Manufacturer Identifier - first 3 chars)
 */
export function getManufacturerFromVIN(vin: string): string | null {
  const validation = validateVIN(vin)
  if (!validation.isValid) return null

  const cleanVin = validation.cleanVin!
  const wmi = cleanVin.substring(0, 3)
  
  // Common WMI mappings
  const wmiMap: { [key: string]: string } = {
    "1G1": "Chevrolet",
    "1G6": "Cadillac", 
    "1GM": "Pontiac",
    "1GC": "Chevrolet Truck",
    "1FT": "Ford Truck",
    "1FA": "Ford",
    "1FM": "Ford Motor Company",
    "1FD": "Ford",
    "1HG": "Honda",
    "1J4": "Jeep",
    "1N4": "Nissan",
    "1VW": "Volkswagen",
    "2G1": "Chevrolet Canada",
    "2T1": "Toyota",
    "2T2": "Toyota",
    "3VW": "Volkswagen",
    "4F2": "Mazda",
    "4T1": "Toyota",
    "5J6": "Honda",
    "5YJ": "Tesla",
    "JHM": "Honda",
    "JTD": "Toyota",
    "KM8": "Hyundai",
    "KNA": "Kia",
    "SAL": "Land Rover",
    "WBA": "BMW",
    "WBS": "BMW M",
    "WDD": "Mercedes-Benz",
    "WDC": "DaimlerChrysler",
    "YV1": "Volvo"
  }

  return wmiMap[wmi] || "Unknown"
}

/**
 * Cache VIN data to reduce API calls
 */
const vinCache = new Map<string, { data: VINData; timestamp: number }>()
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours

export async function decodeVINWithCache(vin: string): Promise<VINData> {
  const validation = validateVIN(vin)
  if (!validation.isValid) {
    throw new Error(`Invalid VIN: ${validation.errors.join(", ")}`)
  }

  const cleanVin = validation.cleanVin!
  
  // Check cache first
  const cached = vinCache.get(cleanVin)
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return { ...cached.data, source: "cached" }
  }

  try {
    // Try NHTSA API first
    const vinData = await decodeVINFromNHTSA(cleanVin)
    
    // Cache the result
    vinCache.set(cleanVin, {
      data: vinData,
      timestamp: Date.now()
    })
    
    return vinData
  } catch (error) {
    // Fallback to manual decoding
    console.warn("NHTSA API failed, using manual decode:", error)
    
    const fallbackData: VINData = {
      vin: cleanVin,
      make: getManufacturerFromVIN(cleanVin) || "Unknown",
      model: "Unknown",
      year: getYearFromVIN(cleanVin) || new Date().getFullYear(),
      bodyType: "Unknown",
      manufacturer: getManufacturerFromVIN(cleanVin) || "Unknown",
      source: "manual",
      errors: ["Unable to decode VIN completely - using partial data"]
    }
    
    return fallbackData
  }
}

/**
 * Clear VIN cache (useful for testing or memory management)
 */
export function clearVINCache(): void {
  vinCache.clear()
}

/**
 * Get VIN cache stats
 */
export function getVINCacheStats(): { size: number; entries: string[] } {
  return {
    size: vinCache.size,
    entries: Array.from(vinCache.keys())
  }
}