// import { NextResponse } from "next/server";
// import { saveEvent, fetchEvents } from "@/app/utils/events";

// export const dynamic = "force-dynamic";

// export async function GET() {
//   try {
//     const data = await fetchEvents();
//     return NextResponse.json(data);
//   } catch (err: any) {
//     return NextResponse.json({ error: err.message }, { status: 400 });
//   }
// }

// export async function POST(req: Request) {
//   try {
//     const body = await req.json();
//     await saveEvent(body);
//     return NextResponse.json({ success: true });
//   } catch (err: any) {
//     return NextResponse.json({ error: err.message }, { status: 400 });
//   }
// }
