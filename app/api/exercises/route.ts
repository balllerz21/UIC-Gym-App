import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Cache
let cachedData: any[] | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 hours

async function loadExercises() {
  const now = Date.now();

  // Use cache if fresh
  if (cachedData && now - lastFetchTime < CACHE_DURATION) {
    return cachedData;
  }

  const res = await fetch("https://oss.exercisedb.dev/api/v1/exercises");

  if (!res.ok) {
    throw new Error("Failed to fetch exercises from ExerciseDB");
  }

  // the real API returns { results, metadata, data }
  const json = await res.json();

  // the exercises are inside json.data
  cachedData = json.data;
  lastFetchTime = now;

  return cachedData;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);

    const search = url.searchParams.get("q")?.toLowerCase() || "";
    const muscle = url.searchParams.get("muscle")?.toLowerCase() || "";
    const equipment = url.searchParams.get("equipment")?.toLowerCase() || "";
    const bodyPart = url.searchParams.get("bodyPart")?.toLowerCase() || "";

    const allExercises = (await loadExercises()) ?? [];

    let filtered = allExercises;

    if (search) {
      filtered = filtered.filter((ex: any) =>
        ex.name.toLowerCase().includes(search)
      );
    }

    if (muscle) {
      filtered = filtered.filter((ex: any) =>
        ex.targetMuscles?.some((m: string) =>
          m.toLowerCase().includes(muscle)
        )
      );
    }

    if (equipment) {
      filtered = filtered.filter((ex: any) =>
        ex.equipments?.some((eq: string) =>
          eq.toLowerCase().includes(equipment)
        )
      );
    }
    
    if (bodyPart) {
      filtered = filtered.filter((ex: any) =>
        ex.bodyParts?.some((bp: string) =>
          bp.toLowerCase().includes(bodyPart)
        )
      );
    }

    return NextResponse.json(
      { count: filtered.length, results: filtered },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Server error fetching exercise data" },
      { status: 500 }
    );
  }
}
