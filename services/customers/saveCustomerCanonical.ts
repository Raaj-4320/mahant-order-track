export type SaveCustomerCanonicalAction =
  | "upsertCustomer"
  | "recordPaymentToCustomer"
  | "deleteCustomer";

type SaveCustomerCanonicalDeps<TPayload, TResult> = {
  perform: (payload: TPayload) => Promise<TResult> | TResult;
};

export async function saveCustomerCanonical<TPayload, TResult>(
  action: SaveCustomerCanonicalAction,
  payload: TPayload,
  deps: SaveCustomerCanonicalDeps<TPayload, TResult>,
): Promise<TResult> {
  void action;
  return Promise.resolve(deps.perform(payload));
}
