import { NextResponse } from "next/server";
import { pingMongoDb } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function GET() {
  try {
    return NextResponse.json(await pingMongoDb());
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "MongoDB health check failed." },
      { status: 500 },
    );
  }
}
