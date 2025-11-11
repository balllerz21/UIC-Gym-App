import { NextResponse } from "next/server";

export const dynamic = "force-dynamic"; // prevents caching during dev

export async function GET() {
  try {
    const res = await fetch("https://oss.exercisedb.dev/api/v1/exercises");

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch exercises" },
        { status: 500 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: "Server error fetching exercise data" },
      { status: 500 }
    );
  }
}
