import { collection, doc, getDoc, getDocs, query, runTransaction, setDoc, where } from "firebase/firestore";
import { getFirestoreDb, requireFirebaseBusinessId } from "@/lib/firebase/client";
import { orderFromFirestore, orderToFirestore, sanitizeFirestorePayload } from "@/lib/firebase/mappers";
import { areBusinessValuesEqual } from "@/lib/firebase/noopWrite";
import { measurePerfAsync, recordPerfNoopWrite } from "@/lib/perfDebug";
import { orderNumberCounterPath, orderPath, ordersPath } from "@/lib/firebase/paths";
import type { OrdersService } from "@/services/contracts";
import type { Order } from "@/lib/types";
import { logDB, logError } from "@/lib/logger";
import { didPaymentAgentBreakdownChange, hasMeaningfulPaymentAgentBreakdownInput, logPaymentAgentStateTransition, preservePaymentAgentStateForNonPaymentUpdate } from "@/services/orders/paymentAgentState";

const makeId = () => (globalThis.crypto?.randomUUID?.() ?? `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
const requireDb = () => { const db = getFirestoreDb(); if (!db) throw new Error("Firebase not configured."); return db; };
const businessId = () => requireFirebaseBusinessId();
const ORDER_NO_RE = /^YY-(\d+)$/;

function parseOrderNo(value?: string | null): number | null {
  if (!value) return null;
  const m = value.trim().match(ORDER_NO_RE);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

export const ordersFirebaseService: OrdersService = {
  async listOrders() {
    const db = requireDb();
    const path = ordersPath(businessId());
    const snap = await measurePerfAsync("firestore-read", "orders.listOrders", { path }, () => getDocs(collection(db, path)));
    return snap.docs.map((d) => orderFromFirestore({ id: d.id, ...(d.data() as Record<string, unknown>) })).sort((a, b) => (b.updatedAt || b.date || "").localeCompare(a.updatedAt || a.date || ""));
  },
  async getOrderById(id) {
    const db = requireDb();
    const path = orderPath(businessId(), id);
    const snap = await measurePerfAsync("firestore-read", "orders.getOrderById", { path, orderId: id }, () => getDoc(doc(db, path)));
    if (!snap.exists()) return null;
    return orderFromFirestore({ id: snap.id, ...(snap.data() as Record<string, unknown>) });
  },

  async peekNextOrderNumber() {
    const db = requireDb();
    const bizId = businessId();
    const counterRef = doc(db, orderNumberCounterPath(bizId));
    const counterSnap = await measurePerfAsync("firestore-read", "orders.peekNextOrderNumber.counter", { path: orderNumberCounterPath(bizId) }, () => getDoc(counterRef));
    if (counterSnap.exists()) {
      const maybeNext = Number((counterSnap.data() as any).nextNumber);
      const next = Number.isFinite(maybeNext) && maybeNext >= 301 ? maybeNext : 301;
      return `YY-${next}`;
    }
    const allOrders = await measurePerfAsync("firestore-read", "orders.peekNextOrderNumber.orders", { path: ordersPath(bizId) }, () => getDocs(collection(db, ordersPath(bizId))));
    let maxExisting = 300;
    for (const d of allOrders.docs) {
      const data = d.data() as any;
      const a = parseOrderNo(data.number);
      const b = parseOrderNo(data.orderNumber);
      if (a && a > maxExisting) maxExisting = a;
      if (b && b > maxExisting) maxExisting = b;
    }
    return `YY-${Math.max(maxExisting + 1, 301)}`;
  },
  async allocateNextOrderNumber() {
    const db = requireDb();
    const bizId = businessId();
    const counterRef = doc(db, orderNumberCounterPath(bizId));
    return runTransaction(db, async (tx) => {
      const counterSnap = await tx.get(counterRef);
      let next = 301;
      if (counterSnap.exists()) {
        const maybeNext = Number((counterSnap.data() as any).nextNumber);
        next = Number.isFinite(maybeNext) && maybeNext >= 301 ? maybeNext : 301;
      } else {
        const allOrders = await measurePerfAsync("firestore-read", "orders.allocateNextOrderNumber.orders", { path: ordersPath(bizId) }, () => getDocs(collection(db, ordersPath(bizId))));
        let maxExisting = 300;
        for (const d of allOrders.docs) {
          const data = d.data() as any;
          const a = parseOrderNo(data.number);
          const b = parseOrderNo(data.orderNumber);
          if (a && a > maxExisting) maxExisting = a;
          if (b && b > maxExisting) maxExisting = b;
        }
        next = Math.max(maxExisting + 1, 301);
      }
      tx.set(counterRef, { nextNumber: next + 1, updatedAt: new Date().toISOString() }, { merge: true });
      return `YY-${next}`;
    });
  },
  async upsertOrder(order: Order) {
    const db = requireDb();
    const bizId = businessId();
    const now = new Date().toISOString();
    const id = order.id || makeId();
    const existing = await this.getOrderById(id);
    const paymentAgentChanged = existing ? didPaymentAgentBreakdownChange(existing, order) : true;
    const preparedOrder = existing && (!paymentAgentChanged || !hasMeaningfulPaymentAgentBreakdownInput(order))
      ? preservePaymentAgentStateForNonPaymentUpdate(existing, order, { reason: "orders_firebase_upsert" })
      : order;
    if (existing && didPaymentAgentBreakdownChange(existing, preparedOrder)) {
      logPaymentAgentStateTransition("[PAYMENT_AGENT_STATE_REBUILT]", { orderId: id, reason: "orders_firebase_upsert" });
    }
    const number = preparedOrder.number || preparedOrder.orderNumber || existing?.number || existing?.orderNumber || "";
    const next: Order = { ...preparedOrder, id, number, orderNumber: number, createdAt: existing?.createdAt || preparedOrder.createdAt || now, updatedAt: now, savedAt: preparedOrder.status === "saved" ? (preparedOrder.savedAt || now) : preparedOrder.savedAt } as Order;
    const mapped = orderToFirestore(next);
    const sanitized = sanitizeFirestorePayload(mapped);
    if (existing) {
      const existingSanitized = sanitizeFirestorePayload(orderToFirestore(existing));
      if (areBusinessValuesEqual(existingSanitized.value, sanitized.value)) {
        recordPerfNoopWrite("orders.upsertOrder", { path: orderPath(bizId, id), orderId: id });
        return existing;
      }
    }
    logDB("order_payload_sanitized", { orderId: id, removedUndefinedPaths: sanitized.removedUndefinedPaths });
try {
      await measurePerfAsync("firestore-write", "orders.upsertOrder", { path: orderPath(bizId, id), orderId: id, status: order.status }, () => setDoc(doc(db, orderPath(bizId, id)), sanitized.value, { merge: true }));
} catch (e: any) {
logError("upsert_order_failure", { orderId: id, status: order.status, errorCode: e?.code ?? undefined, errorMessage: e?.message ?? String(e), removedUndefinedPaths: sanitized.removedUndefinedPaths });
      throw e;
    }
    return next;
  },
  async archiveOrder(id: string) {
    const existing = await this.getOrderById(id);
    if (!existing) return;
    await this.upsertOrder({ ...existing, status: "archived" as any });
  },
  async listDraftOrders() {
    const db = requireDb();
    const q = query(collection(db, ordersPath(businessId())), where("status", "==", "draft"));
    const snap = await measurePerfAsync("firestore-read", "orders.listDraftOrders", { path: ordersPath(businessId()), status: "draft" }, () => getDocs(q));
    return snap.docs.map((d) => orderFromFirestore({ id: d.id, ...(d.data() as Record<string, unknown>) }));
  },
  async autosaveDraft(order: Order) {
    const now = new Date().toISOString();
    return this.upsertOrder({ ...order, status: "draft", draftAutosavedAt: now, lastEditedAt: now } as any);
  },
};

