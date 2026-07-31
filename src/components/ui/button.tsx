"use client";

import {
  forwardRef,
  isValidElement,
  cloneElement,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & VARIANTS
============================================================================= */

export type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link"
  | "success"
  | "warning";

export type ButtonSize = "xs" | "sm" | "default" | "lg" | "xl" | "icon";

const variantStyles: Record<ButtonVariant, string> = {
  default:
    "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:ring-ring",
  destructive:
    "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 focus-visible:ring-destructive",
  outline:
    "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring",
  secondary:
    "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 focus-visible:ring-ring",
  ghost:
    "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring",
  link:
    "text-primary underline-offset-4 hover:underline focus-visible:ring-ring active:scale-100",
  success:
    "bg-emerald-600 text-white shadow-sm hover:bg-emerald-600/90 focus-visible:ring-emerald-600",
  warning:
    "bg-amber-500 text-white shadow-sm hover:bg-amber-500/90 focus-visible:ring-amber-500",
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: "h-7 rounded-md px-2 text-[11px] gap-1 [&_svg]:size-3",
  sm: "h-8 rounded-md px-3 text-xs gap-1.5 [&_svg]:size-3.5",
  default: "h-9 rounded-md px-4 py-2 text-sm gap-2 [&_svg]:size-4",
  lg: "h-10 rounded-md px-6 text-base gap-2 [&_svg]:size-5",
  xl: "h-12 rounded-lg px-8 text-lg gap-2.5 [&_svg]:size-6",
  icon: "h-9 w-9 rounded-md p-0 flex items-center justify-center [&_svg]:size-4",
};

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

/**
 * Button Component
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      asChild = false,
      loading = false,
      loadingText,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const isInteractionDisabled = disabled || loading;

    const baseClasses = cn(
      "inline-flex items-center justify-center whitespace-nowrap font-medium cursor-pointer transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0 select-none",
      variantStyles[variant],
      sizeStyles[size],
      className
    );

    const Spinner = (
      <svg
        className="animate-spin text-current"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    const content = (
      <>
        {loading ? (
          <>
            {Spinner}
            {loadingText ? <span>{loadingText}</span> : children}
          </>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </>
    );

    if (asChild && isValidElement(children)) {
      return cloneElement(children as React.ReactElement<any>, {
        ref,
        className: cn(baseClasses, (children.props as any).className),
        disabled: isInteractionDisabled,
        ...props,
      });
    }

    return (
      <button
        ref={ref}
        data-slot="button"
        data-variant={variant}
        data-size={size}
        disabled={isInteractionDisabled}
        className={baseClasses}
        {...props}
      >
        {content}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button };

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Submitting forms, saving data, or confirming destructive operations.
✔ Triggering dialogs, overlays, popovers, or slide-over panels.
✔ Primary call-to-actions across pages, headers, and dashboard cards.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Navigation headers and mobile menu triggers.
• Table actions (edit, view, delete row).
• Form submit footers.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: All Visual Variants
------------------------------------------------------
import { Button } from "@/components/ui/button";

export function AllVariantsExample() {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <Button variant="default">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="success">Success</Button>
      <Button variant="warning">Warning</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="link">Link Button</Button>
    </div>
  );
}

Example 2: Built-in Loading State & Custom Icons
------------------------------------------------------
import { Mail, ArrowRight, Trash2 } from "lucide-react";

export function ButtonFeaturesExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
    //    Dynamic Async State 
      <Button loading loadingText="Saving Changes...">
        Save
      </Button>

    //    Left/Right Icon Slots 
      <Button leftIcon={<Mail />}>Send Mail</Button>
      <Button variant="outline" rightIcon={<ArrowRight />}>
        Continue
      </Button>

    //   Dedicated Square Icon Button 
      <Button variant="destructive" size="icon" aria-label="Delete Item">
        <Trash2 />
      </Button>
    </div>
  );
}

Example 3: Polymorphic Framework Link (Next.js / React Router)
------------------------------------------------------
export function PolymorphicLinkExample() {
  return (
    <Button asChild variant="default" size="lg">
      <a href="/dashboard">
        Go to Dashboard
        <ArrowRight />
      </a>
    </Button>
  );
}
*/