"use client";

import { LoaderCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Field, inputClasses } from "@/components/ui/FormControls";
import { postJson } from "@/lib/client-api";

/** Lets a signed-in student replace their temporary password. */
export function ChangePasswordForm({ minLength }: { minLength: number }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (next !== confirm) {
      setMessage({ tone: "error", text: "The new passwords do not match." });
      return;
    }
    setPending(true);
    const result = await postJson("/api/portal/password", { currentPassword: current, newPassword: next });
    setPending(false);
    if (result.ok) {
      setCurrent("");
      setNext("");
      setConfirm("");
      setMessage({ tone: "success", text: "Your password has been changed." });
    } else {
      setMessage({ tone: "error", text: result.message });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field id="password-current" label="Current password" required>
        <input id="password-current" type="password" autoComplete="current-password" required value={current} onChange={(event) => setCurrent(event.target.value)} className={inputClasses()} />
      </Field>
      <Field id="password-new" label="New password" hint={`At least ${minLength} characters`} required>
        <input id="password-new" type="password" autoComplete="new-password" required minLength={minLength} value={next} onChange={(event) => setNext(event.target.value)} className={inputClasses()} />
      </Field>
      <Field id="password-confirm" label="Confirm new password" required>
        <input id="password-confirm" type="password" autoComplete="new-password" required minLength={minLength} value={confirm} onChange={(event) => setConfirm(event.target.value)} className={inputClasses()} />
      </Field>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={message.tone === "error" ? "text-[13px] text-oxblood" : "text-[13px] text-heritage"}>
          {message.text}
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClasses("primary", "md")}>
        {pending && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        Change password
      </button>
    </form>
  );
}
