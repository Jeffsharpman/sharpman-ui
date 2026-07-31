"use client";

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & VARIANTS
============================================================================= */

export type AlertVariant =
  | "default"
  | "destructive"
  | "success"
  | "warning"
  | "info";

const variantStyles: Record<AlertVariant, string> = {
  default: "bg-background border-border text-foreground [&>svg]:text-foreground",
  destructive:
    "border-destructive/50 bg-destructive/10 text-destructive dark:border-destructive [&>svg]:text-destructive",
  success:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 [&>svg]:text-emerald-600 dark:[&>svg]:text-emerald-400",
  warning:
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 [&>svg]:text-amber-600 dark:[&>svg]:text-amber-400",
  info: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400 [&>svg]:text-sky-600 dark:[&>svg]:text-sky-400",
};

const defaultIcons: Record<AlertVariant, ReactNode> = {
  default: <Info className="h-4 w-4" />,
  destructive: <AlertCircle className="h-4 w-4" />,
  success: <CheckCircle2 className="h-4 w-4" />,
  warning: <AlertTriangle className="h-4 w-4" />,
  info: <Info className="h-4 w-4" />,
};

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface AlertProps extends ComponentPropsWithoutRef<"div"> {
  variant?: AlertVariant;
  icon?: ReactNode;
  hideIcon?: boolean;
  dismissible?: boolean;
  onDismiss?: () => void;
}

/**
 * Alert (Root Container)
 */
const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      className,
      variant = "default",
      icon,
      hideIcon = false,
      dismissible = false,
      onDismiss,
      children,
      ...props
    },
    ref
  ) => {
    const [dismissed, setDismissed] = useState(false);

    if (dismissed) return null;

    const handleDismiss = () => {
      setDismissed(true);
      onDismiss?.();
    };

    const renderedIcon =
      icon !== undefined ? icon : defaultIcons[variant] || defaultIcons.default;

    return (
      <div
        ref={ref}
        role={variant === "destructive" ? "alert" : "status"}
        data-variant={variant}
        className={cn(
          "relative w-full rounded-xl border p-4 text-sm transition-all duration-200",
          "grid grid-cols-[auto_1fr_auto] items-start gap-3",
          variantStyles[variant],
          className
        )}
        {...props}
      >
        {!hideIcon && renderedIcon && (
          <span className="shrink-0 pt-0.5">{renderedIcon}</span>
        )}

        <div className={cn("grid gap-1", hideIcon && "col-span-2")}>
          {children}
        </div>

        {dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close alert"
            className="shrink-0 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }
);
Alert.displayName = "Alert";

export interface AlertTitleProps extends ComponentPropsWithoutRef<"h5"> {}

/**
 * AlertTitle
 */
const AlertTitle = forwardRef<HTMLHeadingElement, AlertTitleProps>(
  ({ className, ...props }, ref) => (
    <h5
      ref={ref}
      className={cn(
        "font-semibold leading-none tracking-tight text-foreground",
        className
      )}
      {...props}
    />
  )
);
AlertTitle.displayName = "AlertTitle";

export interface AlertDescriptionProps extends ComponentPropsWithoutRef<"div"> {}

/**
 * AlertDescription
 */
const AlertDescription = forwardRef<HTMLDivElement, AlertDescriptionProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "text-sm leading-relaxed opacity-90 [&_p]:leading-relaxed",
        className
      )}
      {...props}
    />
  )
);
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Static contextual feedback within a page flow (e.g. form validation summaries).
✔ System notification banners (e.g., account verification required).
✔ Inline warnings or success state feedback that stays visible during user tasks.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Top of form containers (for field submission errors or batch validation).
• User dashboard overview pages (for system alerts or plan limits).
• Checkout pages (for shipping or inventory notices).

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: Standard Informational Alert
------------------------------------------------------
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

export function StandardAlertExample() {
  return (
    <Alert variant="info">
      <AlertTitle>Update Available</AlertTitle>
      <AlertDescription>
        A new version of the dashboard is available. Reload the page to apply changes.
      </AlertDescription>
    </Alert>
  );
}

Example 2: Destructive Error Alert with Custom Actions
------------------------------------------------------
export function DestructiveAlertExample() {
  return (
    <Alert variant="destructive" dismissible onDismiss={() => console.log("Dismissed")}>
      <AlertTitle>Payment Failed</AlertTitle>
      <AlertDescription>
        Your card was declined. Please check your billing details and try again.
      </AlertDescription>
    </Alert>
  );
}

Example 3: Success Banner without Icon
------------------------------------------------------
export function SuccessAlertExample() {
  return (
    <Alert variant="success" hideIcon>
      <AlertTitle>Changes Saved</AlertTitle>
      <AlertDescription>
        Your profile preferences have been successfully updated.
      </AlertDescription>
    </Alert>
  );
}
*/