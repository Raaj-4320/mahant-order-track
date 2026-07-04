export type SaveLifecycleCanonicalAction =
  | "syncOrderLifecycleMetadata"
  | "softDeleteOrder"
  | "restoreOrder"
  | "restoreRecycleBinItem"
  | "safeDeleteProduct"
  | "safeDeleteCustomer"
  | "safeDeletePaymentAgent";

type SaveLifecycleCanonicalDeps<TPayload, TResult> = {
  perform: (payload: TPayload) => Promise<TResult> | TResult;
};

export async function saveLifecycleCanonical<TPayload, TResult>(
  action: SaveLifecycleCanonicalAction,
  payload: TPayload,
  deps: SaveLifecycleCanonicalDeps<TPayload, TResult>,
): Promise<TResult> {
  void action;
  return Promise.resolve(deps.perform(payload));
}
