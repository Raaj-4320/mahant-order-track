import { NextResponse } from "next/server";
import { readOrdersWithIntegrity } from "@/lib/order-engine";

export const runtime = "nodejs";

export async function GET() {
  const generatedAt = new Date().toISOString();
  const result = await readOrdersWithIntegrity();
  const errors = result.issues.filter((issue) => issue.severity === "error").length;
  const warnings = result.issues.filter((issue) => issue.severity === "warning").length;

  return NextResponse.json({
    ok: true,
    generated_at: generatedAt,
    summary: {
      total: result.summary.scanned,
      errors,
      warnings,
      areas: {
        orders: result.issues.filter((issue) => issue.area === "orders").length,
      },
    },
    issues: result.issues,
  });
}
