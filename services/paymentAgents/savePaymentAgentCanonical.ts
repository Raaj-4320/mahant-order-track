export type SavePaymentAgentCanonicalAction =
  | "upsertPaymentAgent"
  | "recordPaymentToAgent"
  | "deletePaymentAgentLedgerEntry"
  | "recalculatePaymentAgentsFromOrders"
  | "repairPaymentAgentsFromSavedOrders"
  | "deletePaymentAgent"
  | "applyOrderSettlement"
  | "reverseOrderSettlement";

type SavePaymentAgentCanonicalDeps<TPayload, TResult> = {
  perform: (payload: TPayload) => Promise<TResult> | TResult;
};

export async function savePaymentAgentCanonical<TPayload, TResult>(
  action: SavePaymentAgentCanonicalAction,
  payload: TPayload,
  deps: SavePaymentAgentCanonicalDeps<TPayload, TResult>,
): Promise<TResult> {
  void action;
  return Promise.resolve(deps.perform(payload));
}
