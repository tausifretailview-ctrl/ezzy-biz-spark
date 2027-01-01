import { supabase } from "@/integrations/supabase/client";

/*
 * Work Report talks to its tables only through the work-report-auth function
 * (supabase/functions/work-report-auth). The function checks the session token
 * it issued at login and decides what each person may see and change.
 */

let sessionToken: string | null = null;

/** Set on login, cleared on logout (WorkReportContext). Kept in memory only, as the user is. */
export function setWorkReportToken(token: string | null) {
  sessionToken = token;
}

let sessionEnded: (() => void) | null = null;

/**
 * Registers what to do when the function refuses the session: it ran out, or the password was
 * changed or reset somewhere else (WorkReportContext sends the person back to the login screen).
 */
export function onWorkReportSessionEnded(handler: (() => void) | null) {
  sessionEnded = handler;
}

/** Calls the function with the session token. Throws with the function's own message on refusal. */
export async function workReportCall<T = unknown>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke("work-report-auth", {
    body: { action, token: sessionToken, ...payload },
  });
  if (data?.error) throw new Error(data.error);
  if (error) {
    // A refusal arrives as an HTTP error; its body holds the reason.
    const response = (error as { context?: Response }).context;
    const reason = await response?.json?.().catch(() => null);
    // 401 is the function's "please log in again". Several requests can get it at once; act on the first.
    if (response?.status === 401 && sessionToken) {
      sessionToken = null;
      sessionEnded?.();
    }
    throw new Error(reason?.error || error.message || "Request failed");
  }
  return data as T;
}
