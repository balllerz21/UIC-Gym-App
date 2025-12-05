import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// variables that help with the querying of the API
let lastQuery = "";
let lastResponse: any = null;
let lastTime = 0;
const TTL = 6000; 

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() || "";

    if (!q) return NextResponse.json({ count: 0, results: [] });

    if (q === lastQuery && Date.now() - lastTime < TTL) {
      return NextResponse.json(lastResponse);
    }

    // url for API requests 
    // checking if API deployment works
    const apiUrl =
      `https://exercisedb-api1.p.rapidapi.com/api/v1/exercises` +
      `?name=${encodeURIComponent(q)}` +
      `&keywords=${encodeURIComponent(q)}` +
      `&limit=3`;

    // fetches requests
    const res = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "x-rapidapi-host": "exercisedb-api1.p.rapidapi.com",
        "x-rapidapi-key": process.env.EXERCISE_DB_API_KEY!,
      },
    });

    if (!res.ok) {
      const txt = await res.text();
      console.error("RapidAPI Error:", txt);
      throw new Error("ExerciseDB failed");
    }

    const json = await res.json();

    const response = {
      count: json.data?.length || 0,
      results: json.data || [],
    };

    lastQuery = q;
    lastTime = Date.now();
    lastResponse = response;

    return NextResponse.json(response);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
