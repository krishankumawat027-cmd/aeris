import { NextRequest, NextResponse } from "next/server";
import { getAirReading } from "@/lib/air-service";

function coordinate(value: string | null, min: number, max: number) {
  const parsed = Number(value);
  return value !== null && value.trim() !== "" && Number.isFinite(parsed) && parsed >= min && parsed <= max
    ? parsed
    : null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const latitude = coordinate(searchParams.get("latitude"), -90, 90);
  const longitude = coordinate(searchParams.get("longitude"), -180, 180);

  if (latitude === null || longitude === null) {
    return NextResponse.json(
      { error: "Provide valid latitude and longitude coordinates." },
      { status: 400 },
    );
  }

  try {
    const reading = await getAirReading(latitude, longitude);
    return NextResponse.json(reading);
  } catch (error) {
    console.error("Air quality request failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve air quality right now. Please try again." },
      { status: 502 },
    );
  }
}
