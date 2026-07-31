"use client";

import {
  forwardRef,
  createContext,
  useContext,
  useState,
  useId,
  useImperativeHandle,
  useRef,
  type HTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type KeyboardEvent,
} from "react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & CONTEXT SETUP
============================================================================= */

interface CollapsibleContextValue {
  open: boolean;
  disabled?: boolean;
  contentId: string;
  triggerId: string;
  toggle: () => void;
}

const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);

function useCollapsible() {
  const context = useContext(CollapsibleContext);
  if (!context) {
    throw new Error(
      "Collapsible components must be used within a <Collapsible /> parent.",
    );
  }
  return context;
}

/* =============================================================================
   1. ROOT CONTAINER
============================================================================= */

interface CollapsibleProps extends HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
}

/**
 * Collapsible
 * Root state container managing open/closed states.
 */
const Collapsible = forwardRef<HTMLDivElement, CollapsibleProps>(
  (
    {
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      disabled = false,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const isControlled = controlledOpen !== undefined;
    const [internalOpen, setInternalOpen] = useState<boolean>(defaultOpen);

    const isOpen = isControlled ? controlledOpen : internalOpen;

    const uniqueId = useId();
    const contentId = `collapsible-content-${uniqueId}`;
    const triggerId = `collapsible-trigger-${uniqueId}`;

    const toggle = () => {
      if (disabled) return;
      const nextOpen = !isOpen;
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    };

    return (
      <CollapsibleContext.Provider
        value={{
          open: isOpen,
          disabled,
          contentId,
          triggerId,
          toggle,
        }}
      >
        <div
          ref={ref}
          data-state={isOpen ? "open" : "closed"}
          data-disabled={disabled ? "" : undefined}
          className={cn("w-full", className)}
          {...props}
        >
          {children}
        </div>
      </CollapsibleContext.Provider>
    );
  },
);

Collapsible.displayName = "Collapsible";

/* =============================================================================
   2. TRIGGER BUTTON
============================================================================= */

interface CollapsibleTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * CollapsibleTrigger
 * Interactive trigger element toggling the disclosure state.
 */
const CollapsibleTrigger = forwardRef<
  HTMLButtonElement,
  CollapsibleTriggerProps
>(({ className, children, onClick, onKeyDown, ...props }, ref) => {
  const { open, disabled, contentId, triggerId, toggle } = useCollapsible();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (!e.defaultPrevented) {
      toggle();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);
    if (!e.defaultPrevented && (e.key === " " || e.key === "Enter")) {
      e.preventDefault();
      toggle();
    }
  };

  return (
    <button
      ref={ref}
      id={triggerId}
      type="button"
      aria-expanded={open}
      aria-controls={contentId}
      aria-disabled={disabled}
      disabled={disabled}
      data-state={open ? "open" : "closed"}
      data-disabled={disabled ? "" : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "inline-flex items-center justify-between font-medium transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});

CollapsibleTrigger.displayName = "CollapsibleTrigger";

/* =============================================================================
   3. CONTENT CONTAINER
============================================================================= */

export interface CollapsibleContentProps extends HTMLAttributes<HTMLDivElement> {
  forceMount?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * CollapsibleContent
 * Expandable container for disclosure content with accessibility attributes.
 */
const CollapsibleContent = forwardRef<HTMLDivElement, CollapsibleContentProps>(
  ({ className, children, forceMount = false, style, ...props }, ref) => {
    const { open, contentId, triggerId } = useCollapsible();
    const contentRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => contentRef.current as HTMLDivElement);

    if (!open && !forceMount) {
      return null;
    }

    return (
      <div
        ref={contentRef}
        id={contentId}
        role="region"
        aria-labelledby={triggerId}
        hidden={!open && !forceMount}
        data-state={open ? "open" : "closed"}
        className={cn(
          "overflow-hidden transition-all data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down",
          className,
        )}
        style={{
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  },
);

CollapsibleContent.displayName = "CollapsibleContent";

/* =============================================================================
   EXPORTS
============================================================================= */

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
export type {
  CollapsibleProps,
  CollapsibleTriggerProps,
};

/* =============================================================================
   IMPLEMENTATION GUIDE
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Use to hide secondary content or optional details until explicitly requested.
✔ Use for collapsible sidebars, filters, or nested navigation trees.
✔ Use for single-item accordions or simple disclosure cards.

✖ NOT TO USE for grouped multi-item disclosures where only one item can open at a time (use `<Accordion />`).
✖ NOT TO USE for modal overlays or temporary contextual popups (use `<Dialog />` or `<Popover />`).

---------------------------------------------------------
HOW TO USE (Usage Examples)
---------------------------------------------------------

Example 1: Basic Uncontrolled Collapsible Section
---------------------------------------------------------
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function BasicCollapsible() {
  return (
    <Collapsible className="w-[350px] space-y-2 rounded-md border p-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">@sharpman starred 3 repositories</h4>
        <CollapsibleTrigger className="rounded px-2 py-1 text-xs border bg-secondary">
          Toggle
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-4 py-2 font-mono text-sm">
        @native-ui/primitives
      </div>
      <CollapsibleContent className="space-y-2">
        <div className="rounded-md border px-4 py-2 font-mono text-sm">
          @tailwind/colors
        </div>
        <div className="rounded-md border px-4 py-2 font-mono text-sm">
          @react/core
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

Example 2: Controlled State Collapsible
---------------------------------------------------------
import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function ControlledCollapsible() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-[350px]">
      <CollapsibleTrigger className="rounded border px-3 py-1.5 text-sm">
        {isOpen ? "Close Details" : "Show Details"}
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 rounded-md border p-4 text-sm text-muted-foreground">
        Here are additional details that were previously hidden!
      </CollapsibleContent>
    </Collapsible>
  );
}
*/
