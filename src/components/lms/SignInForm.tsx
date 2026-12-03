"use client";

import { LoaderCircle, LogIn } from "lucide-react";
import { useActionState } from "react";
import { signInWithPassword, type SignInState } from "@/app/actions/session";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Field, inputClasses } from "@/components/ui/FormControls";

interface SignInFormProps {
  redirectTo: "/portal" | "/admin";
  enabled: boolean;
}

const INITIAL: SignInState = { error: null };

/** Email + password sign-in, submitted to a server action. */
export function SignInForm({ redirectTo, enabled }: SignInFormProps) {
  const [state, action, pending] = useActionState(signInWithPassword, INITIAL);
  const prefix = redirectTo === "/admin" ? "admin" : "portal";

  return (
    <form action={action} className="space-y-5" aria-describedby={state.error ? `${prefix}-signin-error` : undefined}>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <Field id={`${prefix}-email`} label="Email">
        <input
          id={`${prefix}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={!enabled || pending}
          className={inputClasses()}
        />
      </Field>
      <Field id={`${prefix}-password`} label="Password">
        <input
          id={`${prefix}-password`}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={!enabled || pending}
          className={inputClasses()}
        />
      </Field>
      {state.error && (
        <p id={`${prefix}-signin-error`} role="alert" className="border-l-2 border-oxblood pl-3 text-[13px] text-oxblood">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={!enabled || pending} className={buttonClasses("primary", "md", "w-full")}>
        {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <LogIn aria-hidden className="size-4" />}
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
