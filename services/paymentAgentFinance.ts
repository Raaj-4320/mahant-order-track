import type { PaymentAgent } from "@/lib/types";

const clampMoney = (value: number | undefined) => Math.max(0, Number.isFinite(value as number) ? Number(value) : 0);
const clampCount = (value: number | undefined) => Math.max(0, Number(value) || 0);

export type PaymentAgentDirectFinanceSnapshot = {
  totalOrders: number;
  totalAdvanced: number;
  totalUsed: number;
  duePending: number;
  creditLeft: number;
  paymentsMade: number;
  totalPayable: number;
  currentPayable: number;
};

/**
 * @deprecated Use `getPaymentAgentModel()` from `services/models/paymentAgentModel.ts`.
 * This adapter trusts stored aggregate fields on the payment-agent document.
 */
export function getPaymentAgentDirectFinance(agent: PaymentAgent): PaymentAgentDirectFinanceSnapshot {
  const openingCredit = clampMoney(agent.openingCreditBalance);
  const paymentsMade = clampMoney(agent.totalPaidAmount);
  const creditLeft = clampMoney(agent.creditBalance);
  const duePending = clampMoney(agent.currentDuePayable ?? agent.currentPayable);
  const totalUsed = clampMoney(agent.totalUsedAmount);
  const totalOrders = clampCount(agent.totalOrdersPaid);
  const totalPayable = clampMoney(agent.totalPayableAmount ?? agent.currentDuePayable ?? agent.currentPayable);
  const currentPayable = clampMoney(agent.currentPayable ?? agent.currentDuePayable);
  const totalAdvanced = clampMoney(openingCredit + paymentsMade);

  return {
    totalOrders,
    totalAdvanced,
    totalUsed,
    duePending,
    creditLeft,
    paymentsMade,
    totalPayable,
    currentPayable,
  };
}
