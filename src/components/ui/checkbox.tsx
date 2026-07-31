"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useEffect,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from "react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & PROPS
============================================================================= */

type CheckedState = boolean | "indeterminate";

interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "checked" | "onChange" | "defaultChecked"
> {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: CheckedState) => void;
  className?: string;
}

/* =============================================================================
   ICONS (INLINE SVG)
============================================================================= */

const CheckIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const MinusIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M5 12h14" />
  </svg>
);

/* =============================================================================
   PRIMARY CONTROL
============================================================================= */

/**
 * Checkbox
 * Native, accessible checkbox control supporting controlled, uncontrolled,
 * and indeterminate states without Radix UI or external icons.
 */
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className,
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      disabled = false,
      required,
      id,
      name,
      value,
      ...props
    },
    forwardedRef,
  ) => {
    const isControlled = controlledChecked !== undefined;
    const [internalChecked, setInternalChecked] = useState<CheckedState>(
      isControlled ? controlledChecked : defaultChecked,
    );

    const actualChecked = isControlled ? controlledChecked : internalChecked;
    const inputRef = useRef<HTMLInputElement>(null);

    // Sync forwarded ref with internal ref
    useImperativeHandle(
      forwardedRef,
      () => inputRef.current as HTMLInputElement,
    );

    // Sync underlying HTML input's `indeterminate` DOM property
    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = actualChecked === "indeterminate";
      }
    }, [actualChecked]);

    const toggleState = () => {
      if (disabled) return;
      const nextState =
        actualChecked === "indeterminate" ? true : !actualChecked;

      if (!isControlled) {
        setInternalChecked(nextState);
      }
      onCheckedChange?.(nextState);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === " ") {
        e.preventDefault();
        toggleState();
      }
    };

    const isChecked = actualChecked === true;
    const isIndeterminate = actualChecked === "indeterminate";

    return (
      <div className="inline-flex items-center">
        {/* Hidden native checkbox for form submission and HTML accessibility */}
        <input
          ref={inputRef}
          type="checkbox"
          id={id}
          name={name}
          value={value}
          disabled={disabled}
          required={required}
          checked={isChecked}
          onChange={(e) => {
            const next = e.target.checked;
            if (!isControlled) {
              setInternalChecked(next);
            }
            onCheckedChange?.(next);
          }}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />

        {/* Custom Styled Checkbox Root */}
        <div
          role="checkbox"
          tabIndex={disabled ? -1 : 0}
          aria-checked={isIndeterminate ? "mixed" : isChecked}
          aria-disabled={disabled}
          aria-required={required}
          onClick={toggleState}
          onKeyDown={handleKeyDown}
          className={cn(
            "peer grid h-4 w-4 shrink-0 place-content-center rounded-sm border border-primary shadow transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            disabled && "cursor-not-allowed opacity-50",
            (isChecked || isIndeterminate) &&
              "bg-primary text-primary-foreground",
            className,
          )}
          {...props}
        >
          {/* Indicator Icon */}
          {isChecked && <CheckIcon className="h-3.5 w-3.5" />}
          {isIndeterminate && <MinusIcon className="h-3.5 w-3.5" />}
        </div>
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";

/* =============================================================================
   EXPORTS
============================================================================= */

export { Checkbox };
export type { CheckedState, CheckboxProps };

/* =============================================================================
   IMPLEMENTATION GUIDE
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Use when selecting one or multiple items from a list.
✔ Use for binary toggles requiring user confirmation inside forms.
✔ Use when supporting intermediate/mixed states in multi-level selections.

✖ NOT TO USE for immediate toggles without form context (use `<Switch />`).
✖ NOT TO USE for single selection within a group (use `<RadioGroup />`).

---------------------------------------------------------
HOW TO USE (Usage Examples)
---------------------------------------------------------

Example 1: Basic Checkbox with Label
---------------------------------------------------------
import { Checkbox } from "@/components/ui/checkbox";

export function BasicCheckbox() {
  return (
    <label className="flex items-center space-x-2 cursor-pointer text-sm font-medium">
      <Checkbox id="terms" />
      <span>Accept terms and conditions</span>
    </label>
  );
}

Example 2: Indeterminate / Mixed Selection
---------------------------------------------------------
import { useState } from "react";
import { Checkbox, type CheckedState } from "@/components/ui/checkbox";

export function IndeterminateExample() {
  const [parentChecked, setParentChecked] = useState<CheckedState>("indeterminate");

  return (
    <div className="space-y-2">
      <label className="flex items-center space-x-2 text-sm font-semibold">
        <Checkbox
          checked={parentChecked}
          onCheckedChange={(val) => setParentChecked(val)}
        />
        <span>Select All Features</span>
      </label>
    </div>
  );
}
*/
