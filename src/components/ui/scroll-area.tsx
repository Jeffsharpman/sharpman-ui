"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: ScrollArea
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Container / Custom Scrollbar Layout
 *
 * PATTERN
 * -------
 * Compound Component (Zero External Dependencies)
 *
 * DESCRIPTION
 * -----------
 * A custom scrollable container component providing consistent styled scrollbars
 * across browsers without adding extra dependencies like `@radix-ui/react-scroll-area`.
 * Uses native scrolling under the hood for maximum performance, mobile touch fidelity,
 * and keyboard accessibility.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & STYLES
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   2. COMPONENTS
============================================================================= */

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal" | "both";
}

/**
 * Root Scroll Area Container
 */
const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, children, orientation = "vertical", ...props }, ref) => {
    const overflowClasses = {
      vertical: "overflow-y-auto overflow-x-hidden",
      horizontal: "overflow-x-auto overflow-y-hidden",
      both: "overflow-auto",
    };

    return (
      <div
        ref={ref}
        className={cn("relative overflow-hidden rounded-[inherit]", className)}
        {...props}
      >
        <div
          className={cn(
            "h-full w-full rounded-[inherit] scrollbar-thin [scrollbar-color:var(--color-border,#e4e4e7)_transparent] [&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/50",
            overflowClasses[orientation],
          )}
        >
          {children}
        </div>
      </div>
    );
  },
);
ScrollArea.displayName = "ScrollArea";

export interface ScrollBarProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal";
}

/**
 * Optional standalone ScrollBar indicator for manual layout composition
 */
const ScrollBar = React.forwardRef<HTMLDivElement, ScrollBarProps>(
  ({ className, orientation = "vertical", ...props }, ref) => (
    <div
      ref={ref}
      data-orientation={orientation}
      className={cn(
        "flex touch-none select-none transition-colors",
        orientation === "vertical" &&
          "h-full w-2.5 border-l border-l-transparent p-px",
        orientation === "horizontal" &&
          "h-2.5 flex-col border-t border-t-transparent p-px",
        className,
      )}
      {...props}
    >
      <div className="relative flex-1 rounded-full bg-border" />
    </div>
  ),
);
ScrollBar.displayName = "ScrollBar";

export { ScrollArea, ScrollBar };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use to constrain long lists, code blocks, or nested contents inside fixed-height cards or sidebars.
✔ Use when custom, slim, cross-browser scrollbar aesthetics are required.
✔ Use for horizontal swipe/scroll carousels or table wrapper containers.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT wrap the entire primary body page—let native window scroll handle top-level page scrolling.
✖ Do NOT use for short content containers that rarely exceed container height.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Sidebar navigation link lists.
• Chat message feed containers.
• Notification drop-down panel lists.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Fixed Height Sidebar Scroll Example:

import { ScrollArea } from "@/components/ui/scroll-area";

export function SidebarNavigation() {
  const tags = Array.from({ length: 50 }).map((_, i) => `Item v1.0.${i}`);

  return (
    <ScrollArea className="h-72 w-48 rounded-md border p-4">
      <div className="space-y-2">
        <h4 className="text-sm font-medium leading-none">Tags</h4>
        {tags.map((tag) => (
          <div key={tag} className="text-sm text-muted-foreground">
            {tag}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
*/
