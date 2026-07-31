"use client";

import * as React from "react";

// Local Class Name Utility
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* =============================================================================
   1. TYPES & VARIANT HELPERS
============================================================================= */

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "default" | "sm" | "lg";

export interface ToggleVariantsProps {
  variant?: ToggleVariant;
  size?: ToggleSize;
  className?: string;
}

export function toggleVariants({
  variant = "default",
  size = "default",
  className,
}: ToggleVariantsProps = {}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium cursor-pointer transition-colors hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed data-[state=on]:bg-accent data-[state=on]:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

  const variants: Record<ToggleVariant, string> = {
    default: "bg-transparent",
    outline:
      "border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground",
  };

  const sizes: Record<ToggleSize, string> = {
    default: "h-9 px-2 min-w-9",
    sm: "h-8 px-1.5 min-w-8",
    lg: "h-10 px-2.5 min-w-10",
  };

  return cn(base, variants[variant], sizes[size], className);
}

/* =============================================================================
   2. COMPONENT IMPLEMENTATION (ZERO DEPENDENCIES)
============================================================================= */

export interface ToggleProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">,
    ToggleVariantsProps {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      pressed: controlledPressed,
      defaultPressed = false,
      onPressedChange,
      disabled = false,
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    const isControlled = controlledPressed !== undefined;
    const [uncontrolledPressed, setUncontrolledPressed] =
      React.useState<boolean>(defaultPressed);

    const pressed = isControlled ? controlledPressed : uncontrolledPressed;

    const toggle = React.useCallback(() => {
      if (disabled) return;
      const nextPressed = !pressed;

      if (!isControlled) {
        setUncontrolledPressed(nextPressed);
      }

      onPressedChange?.(nextPressed);
    }, [disabled, isControlled, onPressedChange, pressed]);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (!e.defaultPrevented) {
        toggle();
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={pressed}
        data-state={pressed ? "on" : "off"}
        disabled={disabled}
        onClick={handleClick}
        className={toggleVariants({ variant, size, className })}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Toggle.displayName = "Toggle";

/* ============================================================================
 WHEN, WHERE, AND HOW TO USE THIS TOGGLE COMPONENT
 ============================================================================

 WHEN TO USE IT:
 ---------------
 - Use for two-state button toggles (e.g., Bookmark, Favorite, Pin, Mute).
 - Ideal for standalone interactive icons that can be on/off.
 - Replaces `@radix-ui/react-toggle` and `class-variance-authority` with
   a zero-dependency implementation.

 WHERE TO USE IT:
 ----------------
 - Card header actions, editor action bars, filter triggers, and interactive list items.

 HOW TO USE IT:
 --------------
 1. Copy this file into your components directory (e.g., `components/toggle.tsx`).
 2. Use as a standalone controlled or uncontrolled toggle:

 ```tsx
 import { Toggle } from "./toggle";
 import { Bookmark } from "lucide-react";

 export function BookmarkButton() {
   const [isBookmarked, setIsBookmarked] = React.useState(false);

   return (
     <Toggle * // aria-label="Toggle bookmark" onPressedChange="{setIsBookmarked}" pressed="{isBookmarked}" variant="outline">
       <Bookmark className={isBookmarked ? "fill-current" : ""} />
     </Toggle>
   );
 }
 ```
*/
