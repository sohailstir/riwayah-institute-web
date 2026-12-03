import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Accessible form primitives in the Institute's style. Native inputs keep
 * keyboard and screen-reader behaviour; option cards and chips are styled
 * labels around visually hidden radios and checkboxes.
 */

export function inputClasses(invalid?: boolean): string {
  return cn(
    "block w-full rounded-[2px] bg-white px-4 py-3 text-[0.95rem] text-ink ring-1 ring-inset placeholder:text-ink-muted/50",
    "transition-shadow duration-300 focus:outline-none focus:ring-2",
    invalid ? "ring-oxblood/60 focus:ring-oxblood" : "ring-hairline focus:ring-gold",
  );
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label + control + hint/error, with ids wired for assistive technology. */
export function Field({ id, label, hint, error, required, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[13px] font-semibold text-heritage">
        <span>
          {label}
          {required && (
            <span aria-hidden className="ml-1 text-gold-ink">
              *
            </span>
          )}
        </span>
        {hint && <span className="text-[11.5px] font-normal text-ink-muted">{hint}</span>}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[12.5px] text-oxblood">
          {error}
        </p>
      )}
    </div>
  );
}

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

interface GroupShellProps {
  legend: string;
  hint?: string;
  error?: string;
  errorId: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

function GroupShell({ legend, hint, error, errorId, required, className, children }: GroupShellProps) {
  return (
    <fieldset className={className} aria-describedby={error ? errorId : undefined}>
      <legend className="flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[13px] font-semibold text-heritage">
        <span>
          {legend}
          {required && (
            <span aria-hidden className="ml-1 text-gold-ink">
              *
            </span>
          )}
        </span>
        {hint && <span className="text-[11.5px] font-normal text-ink-muted">{hint}</span>}
      </legend>
      <div className="mt-3">{children}</div>
      {error && (
        <p id={errorId} className="mt-2 text-[12.5px] text-oxblood">
          {error}
        </p>
      )}
    </fieldset>
  );
}

// Interaction styling only: each variant adds its own display, shape and padding,
// so no utility here is ever overridden by another base utility.
const optionSurface =
  "bg-white ring-1 ring-inset ring-hairline transition-colors duration-300 " +
  "group-hover:ring-gold/60 peer-checked:bg-heritage peer-checked:text-ivory peer-checked:ring-heritage " +
  "peer-focus-visible:ring-2 peer-focus-visible:ring-gold";

interface ChoiceGroupProps<T extends string> {
  name: string;
  legend: string;
  options: readonly ChoiceOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  hint?: string;
  error?: string;
  required?: boolean;
  /** Tailwind grid classes for the option layout. */
  layout?: string;
  className?: string;
}

/** A single-choice group rendered as option cards (native radios). */
export function ChoiceGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  hint,
  error,
  required,
  layout = "grid grid-cols-1 gap-2.5 sm:grid-cols-2",
  className,
}: ChoiceGroupProps<T>) {
  return (
    <GroupShell legend={legend} hint={hint} error={error} errorId={`${name}-error`} required={required} className={className}>
      <div className={layout}>
        {options.map((option) => (
          <label key={option.value} className="group relative block cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className={cn(optionSurface, "block h-full rounded-[2px] px-4 py-3")}>
              <span className="block text-[0.92rem] font-medium leading-snug">{option.label}</span>
              {option.hint && (
                <span className="mt-0.5 block text-[12px] text-ink-muted group-has-[:checked]:text-ivory/65">{option.hint}</span>
              )}
            </span>
          </label>
        ))}
      </div>
    </GroupShell>
  );
}

interface ChipGroupProps<T extends string> {
  name: string;
  legend: string;
  options: readonly ChoiceOption<T>[];
  values: readonly T[];
  onChange: (values: T[]) => void;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
}

/** A multiple-choice group rendered as chips (native checkboxes). */
export function ChipGroup<T extends string>({ name, legend, options, values, onChange, hint, error, required, className }: ChipGroupProps<T>) {
  const toggle = (value: T) =>
    onChange(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);

  return (
    <GroupShell legend={legend} hint={hint} error={error} errorId={`${name}-error`} required={required} className={className}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className="group relative cursor-pointer">
            <input
              type="checkbox"
              name={name}
              value={option.value}
              checked={values.includes(option.value)}
              onChange={() => toggle(option.value)}
              className="peer sr-only"
            />
            <span className={cn(optionSurface, "inline-flex items-baseline gap-2 rounded-full px-4 py-2")}>
              <span className="text-[0.86rem] font-medium">{option.label}</span>
              {option.hint && <span className="text-[11px] text-ink-muted group-has-[:checked]:text-ivory/65">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </GroupShell>
  );
}
