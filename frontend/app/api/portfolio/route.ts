import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/portfolio-data";

export async function GET() {
  try {
    const data = await getPortfolioData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch {
    return NextResponse.json(
      { error: "Portfolio data could not be loaded" },
      { status: 500 },
    );
  }
}
