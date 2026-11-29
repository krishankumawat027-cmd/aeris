import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query || query.length < 2 || query.length > 100) {
    return NextResponse.json(
      { error: "Enter a place name between 2 and 100 characters." },
      { status: 400 },
    );
  }

  try {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.search = new URLSearchParams({
      name: query,
      count: "6",
      language: "en",
      format: "json",
    }).toString();
    const response = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: "Location search is temporarily unavailable." },
        { status: 502 },
      );
    }
    const data = await response.json();
    return NextResponse.json({ results: data.results ?? [] });
  } catch (error) {
    console.error("Location search failed:", error);
    return NextResponse.json(
      { error: "Unable to search for that location right now." },
      { status: 502 },
    );
  }
}
