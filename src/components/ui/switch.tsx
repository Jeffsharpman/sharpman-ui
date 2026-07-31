"use client";

import * as React from "react";

// Local Class Name Utility
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* =============================================================================
   1. TYPES & INTERFACES
============================================================================= */

export interface SwitchProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
  value?: string;
}

/* =============================================================================
   2. COMPONENT IMPLEMENTATION (ZERO DEPENDENCIES)
============================================================================= */

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      className,
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      disabled = false,
      name,
      value = "on",
      onClick,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const isControlled = controlledChecked !== undefined;
    const [uncontrolledChecked, setUncontrolledChecked] =
      React.useState<boolean>(defaultChecked);

    const checked = isControlled ? controlledChecked : uncontrolledChecked;

    const toggleSwitch = React.useCallback(() => {
      if (disabled) return;
      const nextChecked = !checked;

      if (!isControlled) {
        setUncontrolledChecked(nextChecked);
      }

      onCheckedChange?.(nextChecked);
    }, [checked, disabled, isControlled, onCheckedChange]);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (!e.defaultPrevented) {
        toggleSwitch();
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(e);
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggleSwitch();
      }
    };

    return (
      <>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          data-state={checked ? "checked" : "unchecked"}
          disabled={disabled}
          ref={ref}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          className={cn(
            "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
            className,
          )}
          {...props}
        >
          <span
            data-state={checked ? "checked" : "unchecked"}
            className={cn(
              "pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0",
            )}
          />
        </button>

        {/* Hidden Input for HTML Form Integration */}
        {name && (
          <input
            type="checkbox"
            name={name}
            value={value}
            checked={checked}
            onChange={() => {}}
            tabIndex={-1}
            aria-hidden="true"
            style={{
              transform: "translateX(-100%)",
              position: "absolute",
              pointerEvents: "none",
              opacity: 0,
              margin: 0,
              width: "1px",
              height: "1px",
            }}
          />
        )}
      </>
    );
  },
);

Switch.displayName = "Switch";

/* ============================================================================
 WHEN, WHERE, AND HOW TO USE THIS SWITCH COMPONENT
 ============================================================================

 WHEN TO USE IT:
 ---------------
 - Use to trigger binary state toggles (e.g., On/Off, Enable/Disable settings).
 - Ideal for instant state changes that take immediate effect without submitting a form.
 - Replaces `@radix-ui/react-switch` with a zero-dependency local implementation.

 WHERE TO USE IT:
 ----------------
 - User preference panels, notification settings, theme toggles, and feature flags.

 HOW TO USE IT:
 --------------
 1. Copy this entire file into your components folder (e.g., `components/switch.tsx`).
 2. Use as a standalone controlled or uncontrolled toggle:

 ```tsx
 import { Switch } from "./switch";

 export function NotificationsSetting() {
   const [enabled, setEnabled] = React.useState(true);

   return (
     <div className="flex items-center justify-between p-4 border rounded-lg">
       <div className="space-y-0.5">
         <label className="text-sm font-medium">Push Notifications</label>
         <p className="text-xs text-muted-foreground">
           Receive alerts about recent updates directly on your device.
         </p>
       </div>
       <Switch checked="{enabled}" onCheckedChange="{setEnabled}"/>
     </div>
   );
 }
 ```
*/
