/*
 * Shared state shape returned by property form actions. Kept in a plain module
 * (not a "use server" file) so that both server and client code can import it.
 */
export interface PropertyActionState {
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Submitted values, echoed back so the form can be refilled after an error. */
  values?: Record<string, string>;
  /** Incremented on every failed attempt, to remount the fields with the echoed values. */
  attempt?: number;
}

/** Keeps the typed values (never the media lists) so the form can be refilled. */
export function echoValues(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (key === "images" || key === "videos") continue;
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

export function failedState(
  previous: PropertyActionState,
  form: FormData,
  fieldErrors: Record<string, string>,
): PropertyActionState {
  return {
    error: "Please correct the highlighted fields.",
    fieldErrors,
    values: echoValues(form),
    attempt: (previous.attempt ?? 0) + 1,
  };
}

/** Shape returned by sign-in and registration actions. */
export interface AuthState {
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Set after a landlord registers, to show the "awaiting approval" message. */
  registered?: boolean;
}
