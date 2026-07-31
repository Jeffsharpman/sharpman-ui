"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: RadioGroup
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Form Controls / Input Components
 *
 * PATTERN
 * -------
 * Compound Component (Context Provider + Keyboard Navigation Engine)
 *
 * DESCRIPTION
 * -----------
 * A single-select radio button group for form inputs.
 * Features keyboard arrow navigation, focus management, full accessibility roles,
 * and built-in SVG indicators without relying on `@radix-ui/react-radio-group` or Lucide icons.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & SVG ICONS
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/** Pure SVG Circle Dot Icon */
function CircleDotIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <circle cx="12" cy="12" r="7" />
    </svg>
  );
}

/* =============================================================================
   2. CONTEXT & TYPES
============================================================================= */

interface RadioGroupContextValue {
  value?: string;
  disabled?: boolean;
  name?: string;
  onValueChange?: (value: string) => void;
  registerItem: (value: string, ref: HTMLButtonElement | null) => void;
  unregisterItem: (value: string) => void;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(
  null,
);

function useRadioGroupContext() {
  const context = React.useContext(RadioGroupContext);
  if (!context) {
    throw new Error("RadioGroupItem must be used within <RadioGroup />");
  }
  return context;
}

/* =============================================================================
   3. COMPONENTS
============================================================================= */

export interface RadioGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  name?: string;
}

/**
 * Root Radio Group Container
 */
const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      className,
      value: controlledValue,
      defaultValue,
      onValueChange,
      disabled = false,
      name,
      children,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState<
      string | undefined
    >(defaultValue);
    const isControlled = controlledValue !== undefined;
    const value = isControlled ? controlledValue : uncontrolledValue;

    const itemRefs = React.useRef<Map<string, HTMLButtonElement | null>>(
      new Map(),
    );

    const registerItem = React.useCallback(
      (val: string, elementRef: HTMLButtonElement | null) => {
        if (elementRef) {
          itemRefs.current.set(val, elementRef);
        } else {
          itemRefs.current.delete(val);
        }
      },
      [],
    );

    const unregisterItem = React.useCallback((val: string) => {
      itemRefs.current.delete(val);
    }, []);

    const handleValueChange = React.useCallback(
      (nextValue: string) => {
        if (!isControlled) {
          setUncontrolledValue(nextValue);
        }
        onValueChange?.(nextValue);
      },
      [isControlled, onValueChange],
    );

    // Keyboard Arrow Navigation handling for Radio Groups (WAI-ARIA compliance)
    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || disabled) return;

      const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
      if (!keys.includes(e.key)) return;

      const items = Array.from(itemRefs.current.entries()).filter(
        ([_, node]) => node && !node.disabled,
      );
      if (items.length === 0) return;

      const currentIndex = items.findIndex(([val]) => val === value);
      let nextIndex = 0;

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        nextIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
      }

      const [nextValue, nextNode] = items[nextIndex];
      e.preventDefault();
      handleValueChange(nextValue);
      nextNode?.focus();
    };

    return (
      <RadioGroupContext.Provider
        value={{
          value,
          disabled,
          name,
          onValueChange: handleValueChange,
          registerItem,
          unregisterItem,
        }}
      >
        <div
          ref={ref}
          role="radiogroup"
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className={cn("grid gap-2", className)}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  },
);
RadioGroup.displayName = "RadioGroup";

export interface RadioGroupItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

/**
 * Individual Radio Option Input
 */
const RadioGroupItem = React.forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  ({ className, value, disabled: itemDisabled, onClick, ...props }, ref) => {
    const {
      value: groupValue,
      disabled: groupDisabled,
      name,
      onValueChange,
      registerItem,
      unregisterItem,
    } = useRadioGroupContext();

    const isChecked = groupValue === value;
    const isDisabled = groupDisabled || itemDisabled;

    const buttonRef = React.useRef<HTMLButtonElement | null>(null);

    React.useImperativeHandle(
      ref,
      () => buttonRef.current as HTMLButtonElement,
    );

    React.useEffect(() => {
      registerItem(value, buttonRef.current);
      return () => unregisterItem(value);
    }, [value, registerItem, unregisterItem]);

    return (
      <button
        ref={buttonRef}
        type="button"
        role="radio"
        aria-checked={isChecked}
        disabled={isDisabled}
        tabIndex={isChecked ? 0 : -1}
        className={cn(
          "aspect-square h-4 w-4 rounded-full border border-primary text-primary shadow cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 inline-flex items-center justify-center",
          className,
        )}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && !isDisabled) {
            onValueChange?.(value);
          }
        }}
        {...props}
      >
        {name && isChecked && <input type="hidden" name={name} value={value} />}
        {isChecked && (
          <span className="flex items-center justify-center">
            <CircleDotIcon className="h-2.5 w-2.5 fill-primary" />
          </span>
        )}
      </button>
    );
  },
);
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use when users need to select exactly one option from a small, visible set (2–5 items).
✔ Use when users benefit from comparing all choices simultaneously side-by-side.
✔ Use in checkout flows, settings panels, or forms (e.g., plan selection, payment method).

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use when users can select multiple choices simultaneously—use `<Checkbox />` instead.
✖ Do NOT use when there are 6 or more options—use a `<Select />` dropdown to preserve screen real estate.
✖ Do NOT use for binary on/off switches—use a `<Switch />` toggle instead.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Checkout payment options (Credit Card, PayPal, Apple Pay).
• Form surveys or feedback questionnaires.
• User preference radio sets in settings views.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Settings Radio Form Example:

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function ThemeSelector() {
  const [theme, setTheme] = React.useState("system");

  return (
    <form className="space-y-4">
      <label className="text-sm font-semibold">Theme Preference</label>
      <RadioGroup value={theme} onValueChange={setTheme} name="theme">
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="light" id="theme-light" />
          <label htmlFor="theme-light" className="text-sm cursor-pointer">
            Light Mode
          </label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="dark" id="theme-dark" />
          <label htmlFor="theme-dark" className="text-sm cursor-pointer">
            Dark Mode
          </label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="system" id="theme-system" />
          <label htmlFor="theme-system" className="text-sm cursor-pointer">
            System Default
          </label>
        </div>
      </RadioGroup>
    </form>
  );
}
*/
 