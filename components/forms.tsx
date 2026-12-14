"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useFormState, useFormStatus } from "react-dom";
import type { StaffState } from "@/lib/bk/actions";

function Pending() {
  const { pending } = useFormStatus();
  return pending ? <span className="muted"> Working…</span> : null;
}

/** A form bound to a server action; shows its message and resets on success. */
export function ActionForm({ action, children, className, reset = true }: { action: (s: StaffState, fd: FormData) => Promise<StaffState>; children: ReactNode; className?: string; reset?: boolean }) {
  const [state, run] = useFormState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && reset) ref.current?.reset();
  }, [state, reset]);
  return (
    <form ref={ref} action={run} className={className}>
      {children}
      <Pending />
      {state?.error && <p className="errmsg full">{state.error}</p>}
      {state?.message && <p className={state.ok ? "okmsg full" : "muted full"}>{state.message}</p>}
    </form>
  );
}

export function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
  return (
    <button type="button" className="chip" onClick={(e) => { navigator.clipboard?.writeText(text); (e.currentTarget as HTMLButtonElement).textContent = "Copied"; }}>{label}</button>
  );
}
