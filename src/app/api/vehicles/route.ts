import { getMakesForYear, getModelsForMakeYear, POPULAR_MAKES, YEARS } from "@/lib/vehicles";
import { NextResponse } from "next/server";

// GET /api/vehicles?action=makes
// GET /api/vehicles?action=models&make=Toyota&year=2022
// GET /api/vehicles?action=static  — returns year list + popular makes for instant render
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action");

  try {
    if (action === "static") {
      return NextResponse.json({ years: YEARS, makes: POPULAR_MAKES });
    }

    if (action === "makes") {
      const year = parseInt(searchParams.get("year") ?? "2022");
      const makes = await getMakesForYear(year);
      return NextResponse.json({ makes });
    }

    if (action === "models") {
      const make = searchParams.get("make");
      const year = parseInt(searchParams.get("year") ?? "2022");
      if (!make) {
        return NextResponse.json({ error: "make is required" }, { status: 400 });
      }
      const models = await getModelsForMakeYear(make, year);
      return NextResponse.json({ models });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("Vehicles API error:", err);
    return NextResponse.json({ error: "Failed to fetch vehicle data" }, { status: 500 });
  }
}
