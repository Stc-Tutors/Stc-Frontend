import type { Dispatch, SetStateAction } from "react";

// Optimistic updates for lists held in component state: the change shows at once, the request runs behind it, and if the request fails
// the change is taken back and the reason is returned for the screen to show. Only the one row is put back, so other changes made while
// the request was running are kept.
//
// Use for things the server is all but certain to accept (on/off, delete a row, reorder, mark as read) - never for payments, prices,
// enrolments, payouts or anything else that moves money: those must wait for the server's answer.

type SetList<T> = Dispatch<SetStateAction<T[]>>;
type Action = () => Promise<readonly [{ success?: boolean; message?: string } | null | undefined, string | null | undefined]>;

const FAILED = "That didn't save, so it was put back as it was. Please try again.";

// Server Actions resolve to [response, errorMessage], but reject when the network drops - both count as a failure here.
async function failureOf(request: Action): Promise<string | null> {
  try {
    const [res, error] = await request();
    if (error) return error;
    return res?.success === false ? res.message || FAILED : null;
  } catch {
    return FAILED;
  }
}

// Runs `show` now, and `undo` later if the request fails. Resolves to the error message, or null when it worked.
export async function optimistic(show: () => void, undo: () => void, request: Action): Promise<string | null> {
  show();
  const error = await failureOf(request);
  if (error) undo();
  return error;
}

// Changes some fields of one row.
export function optimisticPatch<T extends { id: string }>(setList: SetList<T>, row: T, patch: Partial<T>, request: Action): Promise<string | null> {
  const before = Object.fromEntries(Object.keys(patch).map((key) => [key, row[key as keyof T]])) as Partial<T>;
  const apply = (fields: Partial<T>) => setList((list) => list.map((item) => (item.id === row.id ? { ...item, ...fields } : item)));
  return optimistic(() => apply(patch), () => apply(before), request);
}

// Takes one row out of the list; it returns to the same place if the request fails.
export function optimisticRemove<T extends { id: string }>(list: T[], setList: SetList<T>, id: string, request: Action): Promise<string | null> {
  const index = list.findIndex((item) => item.id === id);
  const row = list[index];
  return optimistic(
    () => setList((current) => current.filter((item) => item.id !== id)),
    () => {
      if (row) setList((current) => (current.some((item) => item.id === id) ? current : [...current.slice(0, index), row, ...current.slice(index)]));
    },
    request
  );
}
