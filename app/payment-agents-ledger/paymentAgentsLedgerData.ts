import { collection, getDocs, Timestamp } from "firebase/firestore";
import { getFirestoreDb, requireFirebaseBusinessId } from "@/lib/firebase/client";
import { orderFromFirestore } from "@/lib/firebase/mappers";
import { ordersPath, paymentAgentLedgerPath, paymentAgentsPath } from "@/lib/firebase/paths";
import type { Order, PaymentAgent, PaymentAgentLedgerEntry } from "@/lib/types";

export type PaymentAgentIdentity = Pick<
  PaymentAgent,
  "id" | "name" | "agentCode" | "wechatId" | "phone" | "city" | "country" | "status"
>;

export type PaymentAgentLedgerFact = Pick<
  PaymentAgentLedgerEntry,
  | "id"
  | "agentId"
  | "type"
  | "sourceOrderId"
  | "sourceOrderNumber"
  | "sourcePaymentAgentSplitId"
  | "settlementEntryKey"
  | "amount"
  | "creditCreated"
  | "creditUsed"
  | "dueReduced"
  | "paidNow"
  | "payableAfterCredit"
  | "remainingPayable"
  | "newCreditCreated"
  | "resultingCreditBalance"
  | "settlementHash"
  | "active"
  | "isReversed"
  | "reversalOfId"
  | "paymentMethod"
  | "paymentDate"
  | "createdAt"
  | "updatedAt"
> & { note?: string };

export type PaymentAgentsLedgerSnapshot = {
  businessId: string;
  paymentAgentsCollectionPath: string;
  paymentAgentLedgerCollectionPath: string;
  ordersCollectionPath: string;
  agents: PaymentAgentIdentity[];
  ledger: PaymentAgentLedgerFact[];
  liveOrders: Order[];
};

const asString = (value: unknown) => {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
};

const asOptionalString = (value: unknown) => {
  const next = asString(value);
  return next || undefined;
};

const asNumber = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const asBoolean = (value: unknown) => {
  if (typeof value === "boolean") return value;
  return undefined;
};

const asIsoString = (value: unknown) => {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === "object" && value && "toDate" in value && typeof value.toDate === "function") {
    const date = value.toDate();
    return date instanceof Date ? date.toISOString() : undefined;
  }
  return undefined;
};

const toPaymentAgentIdentity = (id: string, data: Record<string, unknown>): PaymentAgentIdentity => ({
  id,
  name: asString(data.name) || id,
  agentCode: asString(data.agentCode),
  wechatId: asOptionalString(data.wechatId),
  phone: asOptionalString(data.phone),
  city: asOptionalString(data.city),
  country: asOptionalString(data.country),
  status: (asString(data.status) || "active") as PaymentAgent["status"],
});

const toPaymentAgentLedgerFact = (id: string, data: Record<string, unknown>): PaymentAgentLedgerFact => ({
  id,
  agentId: asString(data.agentId),
  type: (asString(data.type) || "order_settlement") as PaymentAgentLedgerEntry["type"],
  sourceOrderId: asOptionalString(data.sourceOrderId),
  sourceOrderNumber: asOptionalString(data.sourceOrderNumber),
  sourcePaymentAgentSplitId: asOptionalString(data.sourcePaymentAgentSplitId),
  settlementEntryKey: asOptionalString(data.settlementEntryKey),
  amount: asNumber(data.amount),
  creditCreated: asNumber(data.creditCreated),
  creditUsed: asNumber(data.creditUsed),
  dueReduced: asNumber(data.dueReduced),
  paidNow: asNumber(data.paidNow),
  payableAfterCredit: asNumber(data.payableAfterCredit),
  remainingPayable: asNumber(data.remainingPayable),
  newCreditCreated: asNumber(data.newCreditCreated),
  resultingCreditBalance: asNumber(data.resultingCreditBalance),
  settlementHash: asOptionalString(data.settlementHash),
  active: asBoolean(data.active),
  isReversed: asBoolean(data.isReversed),
  reversalOfId: asOptionalString(data.reversalOfId),
  paymentMethod: asOptionalString(data.paymentMethod),
  paymentDate: asIsoString(data.paymentDate),
  createdAt: asIsoString(data.createdAt) || new Date(0).toISOString(),
  updatedAt: asIsoString(data.updatedAt),
  note: asOptionalString(data.note),
});

export async function readPaymentAgentsLedgerSnapshot(): Promise<PaymentAgentsLedgerSnapshot> {
  const db = getFirestoreDb();
  if (!db) {
    throw new Error("Firebase is not configured for this environment.");
  }

  const businessId = requireFirebaseBusinessId();
  const paymentAgentsCollectionPath = paymentAgentsPath(businessId);
  const paymentAgentLedgerCollectionPath = paymentAgentLedgerPath(businessId);
  const ordersCollectionPath = ordersPath(businessId);

  const [agentsSnap, ledgerSnap, ordersSnap] = await Promise.all([
    getDocs(collection(db, paymentAgentsCollectionPath)),
    getDocs(collection(db, paymentAgentLedgerCollectionPath)),
    getDocs(collection(db, ordersCollectionPath)),
  ]);

  return {
    businessId,
    paymentAgentsCollectionPath,
    paymentAgentLedgerCollectionPath,
    ordersCollectionPath,
    agents: agentsSnap.docs
      .map((doc) => toPaymentAgentIdentity(doc.id, doc.data() as Record<string, unknown>))
      .sort((left, right) => left.name.localeCompare(right.name)),
    ledger: ledgerSnap.docs.map((doc) => toPaymentAgentLedgerFact(doc.id, doc.data() as Record<string, unknown>)),
    liveOrders: ordersSnap.docs
      .map((doc) => orderFromFirestore({ id: doc.id, ...(doc.data() as Record<string, unknown>) }))
      .filter((order) => {
        const status = (order.status || "").trim().toLowerCase();
        return status === "saved" || status === "";
      }),
  };
}
