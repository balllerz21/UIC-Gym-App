import { NextResponse } from "next/server";
import { addWorkout, fetchWorkouts } from "@/app/utils/workouts";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await fetchWorkouts();
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    await addWorkout(body);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
