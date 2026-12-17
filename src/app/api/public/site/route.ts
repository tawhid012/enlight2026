import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/repository";

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load site data." },
      { status: 500 }
    );
  }
}
