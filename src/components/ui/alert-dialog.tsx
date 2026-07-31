"use client";

import {
  createContext,
  useContext,
  useState,
  useId,
  useRef,
  useEffect,
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
// Note: lucide-react icons are not used in this module. Import them where needed in consuming components.

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & CONTEXTS
============================================================================= */

interface AlertDialogContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
}

const AlertDialogContext = createContext<AlertDialogContextValue | null>(null);

function useAlertDialog() {
  const context = useContext(AlertDialogContext);
  if (!context) {
    throw new Error(
      "AlertDialog components must be used within an <AlertDialog />",
    );
  }
  return context;
}

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface AlertDialogProps {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * AlertDialog (Root Container)
 */
function AlertDialog({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}: AlertDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const id = useId();

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const setIsOpen = (nextOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const titleId = `alert-dialog-title-${id}`;
  const descriptionId = `alert-dialog-description-${id}`;

  return (
    <AlertDialogContext.Provider
      value={{ isOpen, setIsOpen, titleId, descriptionId }}
    >
      {children}
    </AlertDialogContext.Provider>
  );
}

export interface AlertDialogTriggerProps extends ComponentPropsWithoutRef<"button"> {
  asChild?: boolean;
}

/**
 * AlertDialogTrigger
 */
const AlertDialogTrigger = forwardRef<
  HTMLButtonElement,
  AlertDialogTriggerProps
>(({ className, onClick, children, ...props }, ref) => {
  const { isOpen, setIsOpen } = useAlertDialog();

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (!e.defaultPrevented) {
      setIsOpen(true);
    }
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      data-state={isOpen ? "open" : "closed"}
      onClick={handleClick}
      className={cn("inline-flex items-center justify-center", className)}
      {...props}
    >
      {children}
    </button>
  );
});
AlertDialogTrigger.displayName = "AlertDialogTrigger";

export interface AlertDialogPortalProps {
  children: ReactNode;
  container?: HTMLElement;
}

/**
 * AlertDialogPortal
 */
function AlertDialogPortal({ children, container }: AlertDialogPortalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const targetContainer =
    container || (typeof document !== "undefined" ? document.body : null);

  return targetContainer ? createPortal(children, targetContainer) : null;
}

export interface AlertDialogOverlayProps extends ComponentPropsWithoutRef<"div"> {}

/**
 * AlertDialogOverlay
 */
const AlertDialogOverlay = forwardRef<HTMLDivElement, AlertDialogOverlayProps>(
  ({ className, ...props }, ref) => {
    const { isOpen } = useAlertDialog();

    if (!isOpen) return null;

    return (
      <div
        ref={ref}
        data-state={isOpen ? "open" : "closed"}
        className={cn(
          "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm transition-opacity data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          className,
        )}
        {...props}
      />
    );
  },
);
AlertDialogOverlay.displayName = "AlertDialogOverlay";

export interface AlertDialogContentProps extends ComponentPropsWithoutRef<"div"> {
  container?: HTMLElement;
}

/**
 * AlertDialogContent
 */
const AlertDialogContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(
  ({ className, children, container, ...props }, ref) => {
    const { isOpen, setIsOpen, titleId, descriptionId } = useAlertDialog();
    const contentRef = useRef<HTMLDivElement | null>(null);

    // Lock body scroll when dialog is open
    useEffect(() => {
      if (!isOpen) return;
      const originalStyle = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }, [isOpen]);

    // Handle ESC key and focus trapping
    useEffect(() => {
      if (!isOpen) return;

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setIsOpen(false);
          return;
        }

        if (e.key === "Tab" && contentRef.current) {
          const focusables = Array.from(
            contentRef.current.querySelectorAll<HTMLElement>(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
            ),
          );

          if (focusables.length === 0) return;

          const firstElement = focusables[0];
          const lastElement = focusables[focusables.length - 1];

          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      };

      document.addEventListener("keydown", handleKeyDown);

      // Focus first actionable element inside modal on open
      const timer = setTimeout(() => {
        if (contentRef.current) {
          const firstInputOrButton =
            contentRef.current.querySelector<HTMLElement>(
              'button, [tabindex]:not([tabindex="-1"])',
            );
          firstInputOrButton?.focus();
        }
      }, 10);

      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        clearTimeout(timer);
      };
    }, [isOpen, setIsOpen]);

    if (!isOpen) return null;

    return (
      <AlertDialogPortal container={container}>
        <AlertDialogOverlay />
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          tabIndex={-1}
        >
          <div
            ref={(node) => {
              contentRef.current = node;
              if (typeof ref === "function") ref(node);
              else if (ref)
                (ref as React.MutableRefObject<HTMLDivElement | null>).current =
                  node;
            }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            data-state={isOpen ? "open" : "closed"}
            className={cn(
              "relative w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-lg transition-all duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
              className,
            )}
            {...props}
          >
            {children}
          </div>
        </div>
      </AlertDialogPortal>
    );
  },
);
AlertDialogContent.displayName = "AlertDialogContent";

export interface AlertDialogHeaderProps extends ComponentPropsWithoutRef<"div"> {}

/**
 * AlertDialogHeader
 */
const AlertDialogHeader = forwardRef<HTMLDivElement, AlertDialogHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col space-y-2 text-center sm:text-left",
        className,
      )}
      {...props}
    />
  ),
);
AlertDialogHeader.displayName = "AlertDialogHeader";

export interface AlertDialogFooterProps extends ComponentPropsWithoutRef<"div"> {}

/**
 * AlertDialogFooter
 */
const AlertDialogFooter = forwardRef<HTMLDivElement, AlertDialogFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 space-y-2 space-y-reverse sm:space-y-0 mt-6",
        className,
      )}
      {...props}
    />
  ),
);
AlertDialogFooter.displayName = "AlertDialogFooter";

export interface AlertDialogTitleProps extends ComponentPropsWithoutRef<"h2"> {}

/**
 * AlertDialogTitle
 */
const AlertDialogTitle = forwardRef<HTMLHeadingElement, AlertDialogTitleProps>(
  ({ className, ...props }, ref) => {
    const { titleId } = useAlertDialog();
    return (
      <h2
        ref={ref}
        id={titleId}
        className={cn(
          "text-lg font-semibold text-foreground tracking-tight",
          className,
        )}
        {...props}
      />
    );
  },
);
AlertDialogTitle.displayName = "AlertDialogTitle";

export interface AlertDialogDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

/**
 * AlertDialogDescription
 */
const AlertDialogDescription = forwardRef<
  HTMLParagraphElement,
  AlertDialogDescriptionProps
>(({ className, ...props }, ref) => {
  const { descriptionId } = useAlertDialog();
  return (
    <p
      ref={ref}
      id={descriptionId}
      className={cn("text-sm text-muted-foreground leading-relaxed", className)}
      {...props}
    />
  );
});
AlertDialogDescription.displayName = "AlertDialogDescription";

export interface AlertDialogActionProps extends ComponentPropsWithoutRef<"button"> {}

/**
 * AlertDialogAction
 */
const AlertDialogAction = forwardRef<HTMLButtonElement, AlertDialogActionProps>(
  ({ className, onClick, ...props }, ref) => {
    const { setIsOpen } = useAlertDialog();

    const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (!e.defaultPrevented) {
        setIsOpen(false);
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          className,
        )}
        {...props}
      />
    );
  },
);
AlertDialogAction.displayName = "AlertDialogAction";

export interface AlertDialogCancelProps extends ComponentPropsWithoutRef<"button"> {}

/**
 * AlertDialogCancel
 */
const AlertDialogCancel = forwardRef<HTMLButtonElement, AlertDialogCancelProps>(
  ({ className, onClick, ...props }, ref) => {
    const { setIsOpen } = useAlertDialog();

    const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (!e.defaultPrevented) {
        setIsOpen(false);
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          className,
        )}
        {...props}
      />
    );
  },
);
AlertDialogCancel.displayName = "AlertDialogCancel";

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Confirming irreversible, high-risk actions (e.g. deleting a database, terminating subscriptions).
✔ Displaying critical system halts or security alerts that require immediate user decision.
✔ Preventing accidental loss of work on unsaved forms or navigations.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Account / Workspace Management pages.
• E-commerce payment / order cancellation confirmations.
• Admin panels for data modification or deletion workflows.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: Standard Destructive Confirmation
------------------------------------------------------
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";

export function DestructiveAlertExample() {
  const handleDelete = () => {
    console.log("Resource successfully deleted.");
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger className="mt-5 w-full transition rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
        Delete Project
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          </div>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your
            project repository and remove all associated data.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleDelete}
            className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600"
          >
            Confirm Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

Example 2: Controlled State Usage
------------------------------------------------------
import { useState } from "react";

export function ControlledAlertExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setOpen(true)}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        Open Controlled Alert
      </button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>System Maintenance</AlertDialogTitle>
            <AlertDialogDescription>
              Scheduled maintenance will start in 10 minutes. Please save your work.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction className="bg-primary text-primary-foreground hover:bg-primary/90">
              Acknowledge
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
*/
