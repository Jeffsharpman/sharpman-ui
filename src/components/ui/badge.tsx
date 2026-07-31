"use client";

import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type MouseEvent,
} from "react";
import { X } from "lucide-react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & VARIANTS
============================================================================= */

export type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning"
  | "info";

export type BadgeSize = "sm" | "default" | "lg";

const variantStyles: Record<BadgeVariant, string> = {
  default:
    "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
  secondary:
    "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
  destructive:
    "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
  outline:
    "border-border bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground",
  success:
    "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25",
  warning:
    "border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25",
  info: "border-sky-500/30 bg-sky-500/15 text-sky-600 dark:text-sky-400 hover:bg-sky-500/25",
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[10px] gap-1",
  default: "px-2.5 py-0.5 text-xs gap-1.5",
  lg: "px-3 py-1 text-sm gap-2",
};

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface BadgeProps extends ComponentPropsWithoutRef<"div"> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  pill?: boolean;
  icon?: ReactNode;
  removable?: boolean;
  onRemove?: (e: MouseEvent<HTMLButtonElement>) => void;
}

/**
 * Badge Component
 */
const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      pill = false,
      icon,
      removable = false,
      onRemove,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        data-slot="badge"
        data-variant={variant}
        data-size={size}
        className={cn(
          "inline-flex items-center font-medium border transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
          pill ? "rounded-full" : "rounded-md",
          variantStyles[variant],
          sizeStyles[size],
          className,
        )}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        <span>{children}</span>
        {removable && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove badge"
            className="shrink-0 rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
    );
  },
);
Badge.displayName = "Badge";

export { Badge };

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Categorizing items or tagging content (e.g., blog categories like [Tech], [Design]).
✔ Highlighting status or state (e.g., order status [Active], [Failed], [Pending]).
✔ Rendering counters or meta tags alongside navigation items.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Table columns showing row status indicators.
• Card headers for product availability badges.
• Search filter bars showing active tags.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: All Variant Displays
------------------------------------------------------
import { Badge } from "@/components/ui/badge";

export function AllVariantsExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="default">Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="destructive">Destructive</Badge>
    </div>
  );
}

Example 2: Pill Shaped with Icon and Dismiss Behavior
------------------------------------------------------
import { CheckCircle2 } from "lucide-react";

export function PillIconBadgeExample() {
  return (
    <div className="flex items-center gap-2">
      <Badge 
        variant="success" 
        pill 
        icon={<CheckCircle2 className="h-3.5 w-3.5" />}
      >
        Verified
      </Badge>

      <Badge 
        variant="secondary" 
        pill 
        removable 
        onRemove={() => console.log("Removed")}
      >
        Filter: Active
      </Badge>
    </div>
  );
}

Example 3: Size Variations
------------------------------------------------------
export function SizedBadgesExample() {
  return (
    <div className="flex items-center gap-2">
      <Badge size="sm">Small</Badge>
      <Badge size="default">Default</Badge>
      <Badge size="lg">Large</Badge>
    </div>
  );
}
*/
