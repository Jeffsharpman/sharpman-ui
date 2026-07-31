"use client";

import * as React from "react";

// Local Class Name Utility
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* =============================================================================
   1. TYPES & CONTEXT
============================================================================= */

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "default" | "sm" | "lg";

interface ToggleGroupContextValue {
  type: "single" | "multiple";
  value: string | string[];
  onItemClick: (itemValue: string) => void;
  variant?: ToggleVariant;
  size?: ToggleSize;
  disabled?: boolean;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue | null>(
  null,
);

function useToggleGroupContext() {
  const context = React.useContext(ToggleGroupContext);
  if (!context) {
    throw new Error(
      "ToggleGroupItem components must be used within a <ToggleGroup />",
    );
  }
  return context;
}

/* =============================================================================
   2. VARIANT & STYLING HELPERS
============================================================================= */

function getToggleVariants({
  variant = "default",
  size = "default",
}: {
  variant?: ToggleVariant;
  size?: ToggleSize;
}) {
  const base =
    "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground";

  const variants: Record<ToggleVariant, string> = {
    default: "bg-transparent",
    outline:
      "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
  };

  const sizes: Record<ToggleSize, string> = {
    default: "h-10 px-3",
    sm: "h-9 px-2.5",
    lg: "h-11 px-5",
  };

  return cn(base, variants[variant], sizes[size]);
}

/* =============================================================================
   3. ROOT TOGGLE GROUP COMPONENT
============================================================================= */

export interface ToggleGroupSingleProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "value" | "defaultValue"
> {
  type: "single";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: ToggleVariant;
  size?: ToggleSize;
  disabled?: boolean;
}

export interface ToggleGroupMultipleProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "value" | "defaultValue"
> {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  variant?: ToggleVariant;
  size?: ToggleSize;
  disabled?: boolean;
}

export type ToggleGroupProps =
  | ToggleGroupSingleProps
  | ToggleGroupMultipleProps;

export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      disabled = false,
      type = "single",
      children,
      ...props
    },
    ref,
  ) => {
    // Single state logic
    const singleProps = props as ToggleGroupSingleProps;
    const isSingleControlled = singleProps.value !== undefined;
    const [uncontrolledSingle, setUncontrolledSingle] = React.useState<string>(
      singleProps.defaultValue || "",
    );

    // Multiple state logic
    const multiProps = props as ToggleGroupMultipleProps;
    const isMultiControlled = multiProps.value !== undefined;
    const [uncontrolledMulti, setUncontrolledMulti] = React.useState<string[]>(
      multiProps.defaultValue || [],
    );

    const currentValue =
      type === "single"
        ? isSingleControlled
          ? singleProps.value!
          : uncontrolledSingle
        : isMultiControlled
          ? multiProps.value!
          : uncontrolledMulti;

    const handleItemClick = React.useCallback(
      (itemValue: string) => {
        if (disabled) return;

        if (type === "single") {
          const nextValue = currentValue === itemValue ? "" : itemValue;
          if (!isSingleControlled) {
            setUncontrolledSingle(nextValue);
          }
          singleProps.onValueChange?.(nextValue);
        } else {
          const list = Array.isArray(currentValue) ? currentValue : [];
          const exists = list.includes(itemValue);
          const nextValue = exists
            ? list.filter((v) => v !== itemValue)
            : [...list, itemValue];

          if (!isMultiControlled) {
            setUncontrolledMulti(nextValue);
          }
          multiProps.onValueChange?.(nextValue);
        }
      },
      [
        currentValue,
        disabled,
        isMultiControlled,
        isSingleControlled,
        multiProps,
        singleProps,
        type,
      ],
    );

    return (
      <ToggleGroupContext.Provider
        value={{
          type,
          value: currentValue,
          onItemClick: handleItemClick,
          variant,
          size,
          disabled,
        }}
      >
        <div
          ref={ref}
          role="group"
          className={cn("flex items-center justify-center gap-1", className)}
          {...(props as React.HTMLAttributes<HTMLDivElement>)}
        >
          {children}
        </div>
      </ToggleGroupContext.Provider>
    );
  },
);
ToggleGroup.displayName = "ToggleGroup";

/* =============================================================================
   4. TOGGLE GROUP ITEM COMPONENT
============================================================================= */

export interface ToggleGroupItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  variant?: ToggleVariant;
  size?: ToggleSize;
}

export const ToggleGroupItem = React.forwardRef<
  HTMLButtonElement,
  ToggleGroupItemProps
>(
  (
    { className, children, value, variant, size, disabled, onClick, ...props },
    ref,
  ) => {
    const context = useToggleGroupContext();

    const isPressed = Array.isArray(context.value)
      ? context.value.includes(value)
      : context.value === value;

    const itemDisabled = disabled || context.disabled;

    return (
      <button
        ref={ref}
        type="button"
        role={context.type === "single" ? "radio" : "checkbox"}
        aria-checked={isPressed}
        data-state={isPressed ? "on" : "off"}
        disabled={itemDisabled}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            context.onItemClick(value);
          }
        }}
        className={cn(
          getToggleVariants({
            variant: variant || context.variant,
            size: size || context.size,
          }),
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);
ToggleGroupItem.displayName = "ToggleGroupItem";

/* ============================================================================
 WHEN, WHERE, AND HOW TO USE THIS TOGGLE GROUP COMPONENT
 ============================================================================

 WHEN TO USE IT:
 ---------------
 - Use to present a set of related options where users can select either a single
   option or multiple options (e.g., text alignment controls, view layout toggles).
 - Ideal for inline control bars and compact filter UI configurations.

 WHERE TO USE IT:
 ----------------
 - Text editor toolbars (Bold/Italic/Underline), grid vs. list view selectors,
   and interactive filter panels.

 HOW TO USE IT:
 --------------
 1. Copy this file into your components directory (e.g., `components/toggle-group.tsx`).
 2. Compose using `<ToggleGroup>` and `<ToggleGroupItem>`:

 ```tsx
 import { ToggleGroup, ToggleGroupItem } from "./toggle-group";
 import { Bold, Italic, Underline } from "lucide-react";

 export function TextFormattingToolbar() {
   const [formatting, setFormatting] = React.useState<string[]>(["bold"]);

   return (
     <ToggleGroup * // onValueChange="{setFormatting}" type="multiple" value="{formatting}" variant="outline">
       <ToggleGroupItem aria-label="Toggle bold" value="bold">
         <Bold className="h-4 w-4"/>
       </ToggleGroupItem>
       <ToggleGroupItem aria-label="Toggle italic" value="italic">
         <Italic className="h-4 w-4"/>
       </ToggleGroupItem>
       <ToggleGroupItem aria-label="Toggle underline" value="underline">
         <Underline className="h-4 w-4"/>
       </ToggleGroupItem>
     </ToggleGroup>
   );
 }
 ```
*/
