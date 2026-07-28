import { createCollectionHandlers } from "@/lib/json-api";

export const runtime = "nodejs";

const handlers = createCollectionHandlers("payment-agent-payments");

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
