export type SaveProductCanonicalAction = "upsertProduct" | "archiveProduct";

type SaveProductCanonicalDeps<TPayload, TResult> = {
  perform: (payload: TPayload) => Promise<TResult> | TResult;
};

export async function saveProductCanonical<TPayload, TResult>(
  action: SaveProductCanonicalAction,
  payload: TPayload,
  deps: SaveProductCanonicalDeps<TPayload, TResult>,
): Promise<TResult> {
  void action;
  return Promise.resolve(deps.perform(payload));
}
