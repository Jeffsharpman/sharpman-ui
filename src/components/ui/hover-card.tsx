"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: HoverCard
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Overlay / Disclosure
 *
 * PATTERN
 * -------
 * Compound Component (Context Provider + Pure React Hover Delay Logic)
 *
 * DESCRIPTION
 * -----------
 * A popover that previews content when a user hovers over a trigger element.
 * Includes built-in open/close delays to prevent accidental triggers while
 * moving the cursor, and supports side positioning without external UI libraries.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   2. CONTEXT & TYPES
============================================================================= */

type Align = "start" | "center" | "end";
type Side = "top" | "right" | "bottom" | "left";

interface HoverCardContextValue {
  isOpen: boolean;
  openWithDelay: () => void;
  closeWithDelay: () => void;
  openImmediately: () => void;
  closeImmediately: () => void;
  align: Align;
  side: Side;
  sideOffset: number;
}

const HoverCardContext = React.createContext<HoverCardContextValue | null>(
  null,
);

function useHoverCardContext() {
  const context = React.useContext(HoverCardContext);
  if (!context) {
    throw new Error(
      "HoverCard sub-components must be used within a <HoverCard />",
    );
  }
  return context;
}

interface HoverCardProps {
  children: React.ReactNode;
  openDelay?: number;
  closeDelay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/* =============================================================================
   3. COMPONENTS
============================================================================= */

/**
 * Root wrapper for managing open/close hover timers and state.
 */
const HoverCard: React.FC<HoverCardProps> = ({
  children,
  openDelay = 300,
  closeDelay = 300,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const openTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  const clearTimers = React.useCallback(() => {
    if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
  }, []);

  const openWithDelay = React.useCallback(() => {
    clearTimers();
    openTimeoutRef.current = setTimeout(() => setOpen(true), openDelay);
  }, [clearTimers, openDelay, setOpen]);

  const closeWithDelay = React.useCallback(() => {
    clearTimers();
    closeTimeoutRef.current = setTimeout(() => setOpen(false), closeDelay);
  }, [clearTimers, closeDelay, setOpen]);

  const openImmediately = React.useCallback(() => {
    clearTimers();
    setOpen(true);
  }, [clearTimers, setOpen]);

  const closeImmediately = React.useCallback(() => {
    clearTimers();
    setOpen(false);
  }, [clearTimers, setOpen]);

  React.useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return (
    <HoverCardContext.Provider
      value={{
        isOpen,
        openWithDelay,
        closeWithDelay,
        openImmediately,
        closeImmediately,
        align: "center",
        side: "bottom",
        sideOffset: 4,
      }}
    >
      <div className="relative inline-block">{children}</div>
    </HoverCardContext.Provider>
  );
};

interface HoverCardTriggerProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
}

/**
 * The element that triggers the HoverCard on mouse enter or focus.
 */
const HoverCardTrigger = React.forwardRef<
  HTMLDivElement,
  HoverCardTriggerProps
>(({ children, className, ...props }, ref) => {
  const { openWithDelay, closeWithDelay, openImmediately, closeImmediately } =
    useHoverCardContext();

  return (
    <div
      ref={ref}
      className={cn("inline-block cursor-pointer", className)}
      onMouseEnter={openWithDelay}
      onMouseLeave={closeWithDelay}
      onFocus={openImmediately}
      onBlur={closeImmediately}
      {...props}
    >
      {children}
    </div>
  );
});
HoverCardTrigger.displayName = "HoverCardTrigger";

interface HoverCardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: Align;
  side?: Side;
  sideOffset?: number;
}

/**
 * The floating content card revealed on hover.
 */
const HoverCardContent = React.forwardRef<
  HTMLDivElement,
  HoverCardContentProps
>(
  (
    { className, align = "center", side = "bottom", sideOffset = 4, ...props },
    ref,
  ) => {
    const { isOpen, openWithDelay, closeWithDelay } = useHoverCardContext();

    if (!isOpen) return null;

    // Positioning styles mapped to standard side & alignment props
    const positionClasses = {
      bottom: {
        start: "top-full left-0",
        center: "top-full left-1/2 -translate-x-1/2",
        end: "top-full right-0",
      },
      top: {
        start: "bottom-full left-0",
        center: "bottom-full left-1/2 -translate-x-1/2",
        end: "bottom-full right-0",
      },
      left: {
        start: "right-full top-0",
        center: "right-full top-1/2 -translate-y-1/2",
        end: "right-full bottom-0",
      },
      right: {
        start: "left-full top-0",
        center: "left-full top-1/2 -translate-y-1/2",
        end: "left-full bottom-0",
      },
    };

    const offsetStyle = {
      marginTop: side === "bottom" ? `${sideOffset}px` : undefined,
      marginBottom: side === "top" ? `${sideOffset}px` : undefined,
      marginRight: side === "left" ? `${sideOffset}px` : undefined,
      marginLeft: side === "right" ? `${sideOffset}px` : undefined,
    };

    return (
      <div
        ref={ref}
        style={offsetStyle}
        onMouseEnter={openWithDelay}
        onMouseLeave={closeWithDelay}
        className={cn(
          "absolute z-50 w-64 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none animate-in fade-in-0 zoom-in-95",
          positionClasses[side][align],
          className,
        )}
        {...props}
      />
    );
  },
);
HoverCardContent.displayName = "HoverCardContent";

export { HoverCard, HoverCardTrigger, HoverCardContent };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use when sight-reading previews (e.g., viewing user profiles behind an @mention or avatar).
✔ Use for rich contextual popovers containing images, badges, stats, or secondary actions.
✔ Use when mouse-driven non-critical information speeds up navigation or browsing.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for critical form actions, confirmation steps, or primary context menu tasks.
✖ Do NOT use on touch-first or mobile-only interfaces (hover triggers do not translate well to mobile screens; use a Dialog or Drawer instead).
✖ Do NOT use for simple short text hints—use a basic Tooltip component instead.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Social feeds (hovering over user handles or avatars to show a bio card).
• Data tables / Admin lists (hovering over item IDs or status tags to see quick audits).
• E-commerce listings (hovering over product thumbnails to view quick specs or variant options).

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Basic Usage (Uncontrolled):

import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card";

export function UserBioHoverCard() {
  return (
    <HoverCard openDelay={200} closeDelay={150}>
      <HoverCardTrigger>
        <span className="text-sm font-semibold text-primary underline">@sharpman</span>
      </HoverCardTrigger>
      <HoverCardContent side="bottom" align="start">
        <div className="flex gap-3">
          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold text-sm">
            OJ
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold">Oyenuga Joshua</h4>
            <p className="text-xs text-muted-foreground">
              Web developer building web platforms and UI tools.
            </p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

2. Controlled Usage:

import React, { useState } from "react";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card";

export function ControlledHoverCard() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="p-8">
      <HoverCard open={isOpen} onOpenChange={setIsOpen}>
        <HoverCardTrigger>
          <button className="px-3 py-1.5 text-xs font-medium border rounded-md">
            Product Preview
          </button>
        </HoverCardTrigger>
        <HoverCardContent side="top" align="center">
          <p className="text-xs text-foreground">
            Current Status: {isOpen ? "Previewing Card" : "Hidden"}
          </p>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}
*/
