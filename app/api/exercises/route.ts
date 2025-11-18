import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

let cachedExercises: any[] | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 1000 * 60 * 60 * 24; 

async function loadAllExercises() {
  const now = Date.now();
  if (cachedExercises && now - lastFetchTime < CACHE_DURATION) {
    return cachedExercises;
  }

  console.log("🔄 Fetching ALL exercises from RapidAPI…");

  const res = await fetch(
    "https://exercisedb-api1.p.rapidapi.com/api/v1/exercises?name=Bench%20Press&keywords=chest%20workout%2Cbarbell&limit=5",
    {
      headers: {
        "x-rapidapi-host": "exercisedb-api1.p.rapidapi.com",
        "x-rapidapi-key": process.env.EXERCISE_DB_API_KEY!,
      },
    }
  );

  if (!res.ok) {
    const body = await res.text();
    console.error("ExerciseDB error:", body);
    throw new Error("Failed to fetch exercises");
  }

  const json = await res.json();

  cachedExercises = json.data || [];
  lastFetchTime = now;

  return cachedExercises;
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("q")?.toLowerCase() ?? "";

    const all = await loadAllExercises();

    let filtered = all || [];

    if (search) {
      filtered = filtered.filter((ex: any) => {
        const n = ex.name?.toLowerCase() ?? "";
        const muscles = ex.targetMuscles?.join(" ").toLowerCase() ?? "";
        const equips = ex.equipments?.join(" ").toLowerCase() ?? "";
        const parts = ex.bodyParts?.join(" ").toLowerCase() ?? "";
        const keywords = ex.keywords?.join(" ").toLowerCase() ?? "";

        return (
          n.includes(search) ||
          muscles.includes(search) ||
          equips.includes(search) ||
          parts.includes(search) ||
          keywords.includes(search)
        );
      });
    }

    return NextResponse.json(
      { count: filtered.length, results: filtered },
      { status: 200 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
