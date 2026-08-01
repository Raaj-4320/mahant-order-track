import { NextResponse } from "next/server";
import { getPaymentAgentAudit, repairPaymentAgentAudit } from "@/lib/payment-agent-audit";

export const runtime = "nodejs";

const getAgentId = (request: Request) => new URL(request.url).searchParams.get("agentId")?.trim() || "";

export async function GET(request: Request) {
  const agentId = getAgentId(request);
  if (!agentId) {
    return NextResponse.json({ error: "agentId is required." }, { status: 400 });
  }

  try {
    return NextResponse.json(await getPaymentAgentAudit(agentId));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to audit payment agent data." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const agentId = getAgentId(request);
  if (!agentId) {
    return NextResponse.json({ error: "agentId is required." }, { status: 400 });
  }

  try {
    const result = await repairPaymentAgentAudit(agentId);
    return NextResponse.json(
      {
        ...result,
        error: "Runtime payment repair is disabled. Use the deterministic import or explicit correction operation.",
      },
      { status: 405 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to repair payment agent data." },
      { status: 500 },
    );
  }
}
