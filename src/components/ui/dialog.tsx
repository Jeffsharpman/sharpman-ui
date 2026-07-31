"use client";

import {
  forwardRef,
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useId,
  type HTMLAttributes,
  type ReactNode,
  type MouseEvent,
  type ButtonHTMLAttributes,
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

interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialog() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error(
      "Dialog sub-components must be rendered within a <Dialog /> parent component.",
    );
  }
  return context;
}

/* =============================================================================
   INLINE SVG ICONS
============================================================================= */

const CloseIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

/* =============================================================================
   1. PRIMITIVE EXPORTS & OVERLAY
============================================================================= */

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/**
 * Dialog
 * Root state container for dialog modals.
 */
const Dialog = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: DialogProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const titleId = useId();
  const descriptionId = useId();

  const setOpen = (nextOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  return (
    <DialogContext.Provider
      value={{ open, setOpen, titleId, descriptionId, triggerRef }}
    >
      {children}
    </DialogContext.Provider>
  );
};

export interface DialogTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

/**
 * DialogTrigger
 * Interactive element that opens the dialog modal.
 */
const DialogTrigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(
  ({ className, onClick, children, ...props }, ref) => {
    const { setOpen, triggerRef } = useDialog();

    const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (!e.defaultPrevented) {
        setOpen(true);
      }
    };

    return (
      <button
        ref={(node) => {
          (
            triggerRef as React.MutableRefObject<HTMLButtonElement | null>
          ).current = node;
          if (typeof ref === "function") ref(node);
          else if (ref)
            (ref as React.MutableRefObject<HTMLButtonElement | null>).current =
              node;
        }}
        type="button"
        onClick={handleClick}
        className={cn("inline-flex items-center justify-center", className)}
        {...props}
      >
        {children}
      </button>
    );
  },
);
DialogTrigger.displayName = "DialogTrigger";

export interface DialogPortalProps {
  children?: ReactNode;
}

/**
 * DialogPortal
 * Pass-through wrapper maintaining interface compatibility.
 */
const DialogPortal = ({ children }: DialogPortalProps) => {
  return <>{children}</>;
};

export interface DialogCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {}

/**
 * DialogClose
 * Action button inside content that triggers dialog dismissal.
 */
const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(
  ({ className, onClick, children, ...props }, ref) => {
    const { setOpen } = useDialog();

    const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (!e.defaultPrevented) {
        setOpen(false);
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        onClick={handleClick}
        className={cn("inline-flex items-center justify-center", className)}
        {...props}
      >
        {children}
      </button>
    );
  },
);
DialogClose.displayName = "DialogClose";

export interface DialogOverlayProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * DialogOverlay
 * Backdrop mask shielding the page content behind the modal.
 */
const DialogOverlay = forwardRef<HTMLDivElement, DialogOverlayProps>(
  ({ className, onClick, ...props }, ref) => {
    const { setOpen } = useDialog();

    const handleClick = (e: MouseEvent<HTMLDivElement>) => {
      onClick?.(e);
      if (!e.defaultPrevented) {
        setOpen(false);
      }
    };

    return (
      <div
        ref={ref}
        onClick={handleClick}
        className={cn(
          "fixed inset-0 z-50 bg-black/80 animate-in fade-in-0 duration-200",
          className,
        )}
        {...props}
      />
    );
  },
);
DialogOverlay.displayName = "DialogOverlay";

/* =============================================================================
   2. MAIN CONTAINER & SECTIONS
============================================================================= */

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * DialogContent
 * Centered modal card container handling focus lock, Escape closing, and body scroll lock.
 */
const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, children, ...props }, ref) => {
    const { open, setOpen, titleId, descriptionId, triggerRef } = useDialog();
    const contentRef = useRef<HTMLDivElement>(null);

    // Sync external forwardRef with local contentRef
    useEffect(() => {
      if (!ref) return;
      if (typeof ref === "function") ref(contentRef.current);
      else
        (ref as React.MutableRefObject<HTMLDivElement | null>).current =
          contentRef.current;
    }, [ref]);

    // Handle scroll locking, focus traps, and keyboard dismissals
    useEffect(() => {
      if (!open) return;

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const focusableElements =
        contentRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );

      if (focusableElements && focusableElements.length > 0) {
        focusableElements[0].focus();
      }

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setOpen(false);
        }

        if (
          e.key === "Tab" &&
          focusableElements &&
          focusableElements.length > 0
        ) {
          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];

          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      };

      document.addEventListener("keydown", handleKeyDown);

      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener("keydown", handleKeyDown);
        triggerRef.current?.focus();
      };
    }, [open, setOpen, triggerRef]);

    if (!open) return null;

    return (
      <DialogPortal>
        <DialogOverlay />
        <div
          ref={contentRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          className={cn(
            "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 animate-in fade-in-0 zoom-in-95 sm:rounded-lg",
            className,
          )}
          {...props}
        >
          {children}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
          >
            <CloseIcon className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>
      </DialogPortal>
    );
  },
);
DialogContent.displayName = "DialogContent";

export interface DialogHeaderProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * DialogHeader
 * Container for the dialog title and description text.
 */
const DialogHeader = ({ className, ...props }: DialogHeaderProps) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className,
    )}
    {...props}
  />
);
DialogHeader.displayName = "DialogHeader";

export interface DialogFooterProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * DialogFooter
 * Container for modal action controls (e.g., Cancel, Confirm buttons).
 */
const DialogFooter = ({ className, ...props }: DialogFooterProps) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className,
    )}
    {...props}
  />
);
DialogFooter.displayName = "DialogFooter";

/* =============================================================================
   3. TYPOGRAPHY / ACCESSIBILITY HEADINGS
============================================================================= */

export interface DialogTitleProps extends HTMLAttributes<HTMLHeadingElement> {}

/**
 * DialogTitle
 * Primary title heading for the modal window.
 */
const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(
  ({ className, id, ...props }, ref) => {
    const { titleId } = useDialog();

    return (
      <h2
        ref={ref}
        id={id || titleId}
        className={cn(
          "text-lg font-semibold leading-none tracking-tight",
          className,
        )}
        {...props}
      />
    );
  },
);
DialogTitle.displayName = "DialogTitle";

export interface DialogDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

/**
 * DialogDescription
 * Subtitle or detailed descriptive text for the modal context.
 */
const DialogDescription = forwardRef<
  HTMLParagraphElement,
  DialogDescriptionProps
>(({ className, id, ...props }, ref) => {
  const { descriptionId } = useDialog();

  return (
    <p
      ref={ref}
      id={id || descriptionId}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
});
DialogDescription.displayName = "DialogDescription";

/* =============================================================================
   EXPORTS
============================================================================= */

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};


/* =============================================================================
   IMPLEMENTATION GUIDE
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Use to present critical information or require active user input/confirmation.
✔ Use for complex workflows or form inputs that temporarily interrupt the main app flow.
✔ Use when screen readers need explicit focus management during overlay interactions.

✖ NOT TO USE for non-disruptive notifications (use `<Toast />` or `<Alert />`).
✖ NOT TO USE for simple contextual dropdown actions (use `<DropdownMenu />` or `<Popover />`).

---------------------------------------------------------
HOW TO USE (Usage Examples)
---------------------------------------------------------

Example 1: Basic Standard Dialog Form
---------------------------------------------------------
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function EditProfileDialog() {
  return (
    <Dialog>
      <DialogTrigger className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent">
        Edit Profile
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>
            Make changes to your profile here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="name" className="text-right text-sm font-medium">
              Name
            </label>
            <input
              id="name"
              defaultValue="Oyenuga Joshua"
              className="col-span-3 rounded-md border px-3 py-2 text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent">
            Cancel
          </DialogClose>
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Save changes
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

Example 2: Programmatically Controlled Dialog
---------------------------------------------------------
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function ControlledDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        Open Modal
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Controlled Modal</DialogTitle>
            <DialogDescription>
              This modal's state is managed manually via React state.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
            >
              Close Modal
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
*/
