"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Separator
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Layout / Visual Divider
 *
 * PATTERN
 * -------
 * Single Component (Zero External Dependencies)
 *
 * DESCRIPTION
 * -----------
 * Visually or semantically separates content in a layout horizontally or vertically.
 * Fully supports WAI-ARIA separator semantics (`role="separator"`, `aria-orientation`,
 * and `aria-hidden` for purely decorative dividers) without relying on `@radix-ui/react-separator`.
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
   2. COMPONENT
============================================================================= */

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
}

/**
 * Separator Line Component
 */
const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  (
    { className, orientation = "horizontal", decorative = true, ...props },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        role={decorative ? "none" : "separator"}
        aria-orientation={decorative ? undefined : orientation}
        aria-hidden={decorative ? true : undefined}
        data-orientation={orientation}
        className={cn(
          "shrink-0 bg-border",
          orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
          className,
        )}
        {...props}
      />
    );
  },
);
Separator.displayName = "Separator";

export { Separator };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use to separate distinct sections of text, navigation links, or action groups.
✔ Use to visually divide rows or columns in toolbars and dropdown menus.
✔ Use between content blocks inside cards or sidebars.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use as a container wrapper—it is purely a visual or semantic line.
✖ Do NOT overuse separators to break up every single element; rely on whitespace (`gap` or `space-y`) first.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Header navigation bars (between logo, links, and user menu).
• Breadcrumb navigation or metadata tag strings.
• Dialog or card footers containing action buttons.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Horizontal & Vertical Separation Example:

import { Separator } from "@/components/ui/separator";

export function ProfileHeader() {
  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-semibold">Radix UI Components</h4>
        <p className="text-sm text-muted-foreground">
          An open-source UI component library.
        </p>
      </div>

      <Separator orientation="horizontal" className="bg-red-400"/>

      <div className="flex h-5 items-center space-x-4 text-sm">
        <div>Blog</div>
        <Separator orientation="vertical" className="bg-red-400" />
        <div>Docs</div>
        <Separator orientation="vertical" className="bg-red-400" />
        <div>Source</div>
      </div>
    </div>
  );
}
*/
