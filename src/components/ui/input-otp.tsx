"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: InputOTP
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Form Control / Verification
 *
 * PATTERN
 * -------
 * Compound Component (Hidden Input Engine + Accessible Cell Grid)
 *
 * DESCRIPTION
 * -----------
 * A full-featured One-Time Password (OTP) input component. Manages slot focus,
 * digit values, backspace navigation, and pasting whole codes—without requiring
 * `input-otp` or external icon libraries.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & SVG ICONS
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/**
 * Native SVG replacement for Lucide's `Minus` icon.
 */
function MinusIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M5 12h14" />
    </svg>
  );
}

/* =============================================================================
   2. CONTEXT & TYPES
============================================================================= */

interface InputOTPContextValue {
  value: string;
  maxLength: number;
  focusedIndex: number | null;
  disabled: boolean;
  setFocusedIndex: (index: number | null) => void;
  handleSlotClick: (index: number) => void;
  handleKeyDown: (e: React.KeyboardEvent) => void;
  handlePaste: (e: React.ClipboardEvent) => void;
}

const InputOTPContext = React.createContext<InputOTPContextValue | null>(null);

function useInputOTPContext() {
  const context = React.useContext(InputOTPContext);
  if (!context) {
    throw new Error("InputOTP sub-components must be used within <InputOTP>");
  }
  return context;
}

/* =============================================================================
   3. COMPONENTS
============================================================================= */

export interface InputOTPProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  maxLength: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  containerClassName?: string;
}

/**
 * Root manager component handling focus states, paste events, and value binding.
 */
const InputOTP = React.forwardRef<HTMLInputElement, InputOTPProps>(
  (
    {
      className,
      containerClassName,
      maxLength,
      value: controlledValue,
      defaultValue = "",
      onChange,
      onComplete,
      disabled = false,
      autoFocus = false,
      children,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledValue, setUncontrolledValue] =
      React.useState(defaultValue);
    const isControlled = controlledValue !== undefined;
    const value = isControlled ? controlledValue : uncontrolledValue;

    const [focusedIndex, setFocusedIndex] = React.useState<number | null>(
      autoFocus ? Math.min(value.length, maxLength - 1) : null,
    );

    const hiddenInputRef = React.useRef<HTMLInputElement | null>(null);

    // Merge forwarded ref with internal ref
    React.useImperativeHandle(
      ref,
      () => hiddenInputRef.current as HTMLInputElement,
    );

    const updateValue = React.useCallback(
      (newValue: string) => {
        const sanitized = newValue.slice(0, maxLength);
        if (!isControlled) {
          setUncontrolledValue(sanitized);
        }
        onChange?.(sanitized);
        if (sanitized.length === maxLength) {
          onComplete?.(sanitized);
        }
      },
      [isControlled, maxLength, onChange, onComplete],
    );

    const handleSlotClick = (index: number) => {
      if (disabled) return;
      const targetIndex = Math.min(index, value.length);
      setFocusedIndex(targetIndex);
      hiddenInputRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (disabled) return;

      if (e.key === "Backspace") {
        e.preventDefault();
        if (value.length > 0) {
          const newValue = value.slice(0, -1);
          updateValue(newValue);
          setFocusedIndex(newValue.length);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setFocusedIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setFocusedIndex((prev) =>
          prev !== null && prev < maxLength - 1 ? prev + 1 : maxLength - 1,
        );
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Single character keypress
        e.preventDefault();
        if (value.length < maxLength) {
          const newValue = value + e.key;
          updateValue(newValue);
          setFocusedIndex(Math.min(newValue.length, maxLength - 1));
        }
      }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      if (disabled) return;
      e.preventDefault();
      const pastedData = e.clipboardData.getData("text/plain").trim();
      if (!pastedData) return;

      const newValue = (value + pastedData).slice(0, maxLength);
      updateValue(newValue);
      setFocusedIndex(Math.min(newValue.length, maxLength - 1));
    };

    const handleHiddenInputChange = (
      e: React.ChangeEvent<HTMLInputElement>,
    ) => {
      updateValue(e.target.value);
    };

    return (
      <InputOTPContext.Provider
        value={{
          value,
          maxLength,
          focusedIndex,
          disabled,
          setFocusedIndex,
          handleSlotClick,
          handleKeyDown,
          handlePaste,
        }}
      >
        <div
          className={cn(
            "relative flex items-center gap-2 select-none",
            disabled && "opacity-50 cursor-not-allowed",
            containerClassName,
          )}
          {...props}
        >
          {/* Hidden HTML input element for standard form submissions & screen reader interaction */}
          <input
            ref={hiddenInputRef}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={value}
            disabled={disabled}
            maxLength={maxLength}
            onChange={handleHiddenInputChange}
            onFocus={() => {
              if (focusedIndex === null) {
                setFocusedIndex(Math.min(value.length, maxLength - 1));
              }
            }}
            onBlur={() => setFocusedIndex(null)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            className="absolute inset-0 opacity-0 pointer-events-none w-full h-full"
            aria-label="OTP verification code"
          />
          <div className={cn("flex items-center gap-2", className)}>
            {children}
          </div>
        </div>
      </InputOTPContext.Provider>
    );
  },
);
InputOTP.displayName = "InputOTP";

/**
 * Group container for slot items.
 */
const InputOTPGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center", className)} {...props} />
));
InputOTPGroup.displayName = "InputOTPGroup";

export interface InputOTPSlotProps extends React.HTMLAttributes<HTMLDivElement> {
  index: number;
}

/**
 * Individual slot representing a single digit character cell in the OTP grid.
 */
const InputOTPSlot = React.forwardRef<HTMLDivElement, InputOTPSlotProps>(
  ({ index, className, ...props }, ref) => {
    const { value, focusedIndex, handleSlotClick } = useInputOTPContext();

    const char = value[index] ?? "";
    const isActive = focusedIndex === index;
    const hasFakeCaret = isActive && !char;

    return (
      <div
        ref={ref}
        onClick={() => handleSlotClick(index)}
        className={cn(
          "relative flex h-9 w-9 items-center justify-center border-y border-r border-input text-sm shadow-sm transition-all first:rounded-l-md first:border-l last:rounded-r-md cursor-pointer",
          isActive && "z-10 ring-1 ring-ring border-ring",
          className,
        )}
        {...props}
      >
        {char}
        {hasFakeCaret && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-4 w-px animate-pulse bg-foreground duration-1000" />
          </div>
        )}
      </div>
    );
  },
);
InputOTPSlot.displayName = "InputOTPSlot";

/**
 * Visual separator between slot groups (e.g., dash between code halves).
 */
const InputOTPSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children, ...props }, ref) => (
  <div ref={ref} role="separator" className="text-muted-foreground" {...props}>
    {children ?? <MinusIcon />}
  </div>
));
InputOTPSeparator.displayName = "InputOTPSeparator";

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use for Two-Factor Authentication (2FA) verification screens.
✔ Use for SMS code verification during registration or login flows.
✔ Use for security PIN entry fields (e.g., card authorization, transaction locks).

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for standard multi-digit numbers like prices, quantities, or phone numbers—use `<Input type="number" />` instead.
✖ Do NOT use for credit card security codes (CVV)—a simple standard Input field with 3-4 digit restriction is better suited.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Login & Registration pages (2FA modal or step-by-step auth flows).
• Mobile payment / Transaction authorization modals.
• Account recovery / Password reset confirmation screens.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Basic Usage (Uncontrolled):

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp";

export function BasicOTPExample() {
  const handleComplete = (code: string) => {
    console.log("Submitted OTP:", code);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Verification Code</label>
      <InputOTP maxLength={6} onComplete={handleComplete} autoFocus>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}

2. Controlled Usage with State:

import React, { useState } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

export function ControlledOTPExample() {
  const [value, setValue] = useState("");

  return (
    <div className="space-y-4">
      <InputOTP
        maxLength={4}
        value={value}
        onChange={setValue}
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>

      <p className="text-xs text-muted-foreground">
        Entered value: {value || "None"}
      </p>
    </div>
  );
}
*/
