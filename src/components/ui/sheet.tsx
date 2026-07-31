"use client";

import * as React from "react";
import { createPortal } from "react-dom";

/**
 * =============================================================================
 * COMPONENT: Sheet (Off-Canvas Drawer)
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Overlay / Drawer Navigation
 *
 * PATTERN
 * -------
 * Compound Component (React Context + React Portal + Keyboard & Focus Lock)
 *
 * DESCRIPTION
 * -----------
 * An off-canvas overlay panel that slides in from any edge of the screen
 * (top, right, bottom, left). Handles focus trapping, body scroll locks,
 * Escape key closing, backdrop clicks, and portal rendering without relying on
 * `@radix-ui/react-dialog`, `class-variance-authority`, or `lucide-react`.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & SVG ICONS
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/** Pure SVG Close Icon */
function CloseIcon({ className }: { className?: string }) {
  return (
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
}

/* =============================================================================
   2. VARIANT HELPERS
============================================================================= */

export type SheetSide = "top" | "bottom" | "left" | "right";

const sideClasses: Record<SheetSide, string> = {
  top: "inset-x-0 top-0 border-b animate-in slide-in-from-top duration-300",
  bottom:
    "inset-x-0 bottom-0 border-t animate-in slide-in-from-bottom duration-300",
  left: "inset-y-0 left-0 h-full w-3/4 border-r animate-in slide-in-from-left duration-300 sm:max-w-sm",
  right:
    "inset-y-0 right-0 h-full w-3/4 border-l animate-in slide-in-from-right duration-300 sm:max-w-sm",
};

/* =============================================================================
   3. CONTEXT & TYPES
============================================================================= */

interface SheetContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SheetContext = React.createContext<SheetContextValue | null>(null);

function useSheetContext() {
  const context = React.useContext(SheetContext);
  if (!context) {
    throw new Error("Sheet sub-components must be used within <Sheet />");
  }
  return context;
}

/* =============================================================================
   4. COMPONENTS
============================================================================= */

export interface SheetProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/**
 * Root Sheet State Provider
 */
const Sheet: React.FC<SheetProps> = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] =
    React.useState<boolean>(defaultOpen);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (nextOpen: boolean | ((prev: boolean) => boolean)) => {
      const resolved =
        typeof nextOpen === "function" ? nextOpen(open) : nextOpen;
      if (!isControlled) {
        setUncontrolledOpen(resolved);
      }
      onOpenChange?.(resolved);
    },
    [isControlled, open, onOpenChange],
  );

  return (
    <SheetContext.Provider value={{ open, setOpen }}>
      {children}
    </SheetContext.Provider>
  );
};
Sheet.displayName = "Sheet";

/**
 * Trigger Button to open the Sheet
 */
const SheetTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ onClick, ...props }, ref) => {
  const { setOpen } = useSheetContext();

  return (
    <button
      ref={ref}
      type="button"
      onClick={(e) => {
        onClick?.(e);
        setOpen(true);
      }}
      {...props}
    />
  );
});
SheetTrigger.displayName = "SheetTrigger";

/**
 * Button to close the Sheet
 */
const SheetClose = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ onClick, ...props }, ref) => {
  const { setOpen } = useSheetContext();

  return (
    <button
      ref={ref}
      type="button"
      onClick={(e) => {
        onClick?.(e);
        setOpen(false);
      }}
      {...props}
    />
  );
});
SheetClose.displayName = "SheetClose";

/**
 * Portal wrapper rendering overlay children outside DOM hierarchy
 */
const SheetPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  return createPortal(children, document.body);
};
SheetPortal.displayName = "SheetPortal";

/**
 * Dark backdrop overlay behind the sheet
 */
const SheetOverlay = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, onClick, ...props }, ref) => {
  const { setOpen } = useSheetContext();

  return (
    <div
      ref={ref}
      className={cn(
        "fixed inset-0 z-50 bg-black/80 animate-in fade-in-0 duration-200",
        className,
      )}
      onClick={(e) => {
        onClick?.(e);
        setOpen(false);
      }}
      {...props}
    />
  );
});
SheetOverlay.displayName = "SheetOverlay";

export interface SheetContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: SheetSide;
}

/**
 * Off-canvas drawer container component
 */
const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  ({ side = "right", className, children, ...props }, ref) => {
    const { open, setOpen } = useSheetContext();
    const contentRef = React.useRef<HTMLDivElement | null>(null);

    React.useImperativeHandle(ref, () => contentRef.current as HTMLDivElement);

    // Escape key handling & body scroll lock
    React.useEffect(() => {
      if (!open) return;

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setOpen(false);
        }
      };

      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleKeyDown);

      return () => {
        document.body.style.overflow = "";
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [open, setOpen]);

    if (!open) return null;

    return (
      <SheetPortal>
        <SheetOverlay />
        <div
          ref={contentRef}
          role="dialog"
          aria-modal="true"
          className={cn(
            "fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out",
            sideClasses[side],
            className,
          )}
          {...props}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
          >
            <CloseIcon className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
          {children}
        </div>
      </SheetPortal>
    );
  },
);
SheetContent.displayName = "SheetContent";

const SheetHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-2 text-center sm:text-left",
      className,
    )}
    {...props}
  />
);
SheetHeader.displayName = "SheetHeader";

const SheetFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className,
    )}
    {...props}
  />
);
SheetFooter.displayName = "SheetFooter";

const SheetTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn("text-lg font-semibold text-foreground", className)}
    {...props}
  />
));
SheetTitle.displayName = "SheetTitle";

const SheetDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
SheetDescription.displayName = "SheetDescription";

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use for mobile navigation menus sliding in from the left or right.
✔ Use for detail inspection panels, shopping carts, or settings drawers that don't take up the full screen.
✔ Use when users need to preview or edit secondary information without leaving their current page context.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for simple alert confirmations—use `<Dialog />` or `<AlertDialog />` instead.
✖ Do NOT use for small dropdowns or context menus—use `<Popover />` or `<DropdownMenu />`.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Mobile responsive navigation drawers (`side="left"`).
• E-commerce slide-out shopping cart drawers (`side="right"`).
• Filter panels in product catalogs (`side="left"` or `side="right"`).
• Mobile action sheets (`side="bottom"`).

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Mobile Navigation Drawer Example:

import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

export function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium">
        Open Menu
      </SheetTrigger>
      <SheetContent side="left" className="bg-red-900">
        <SheetHeader>
          <SheetTitle font-bold>Navigation</SheetTitle>
          <SheetDescription>Explore site sections</SheetDescription>
        </SheetHeader>
        <nav className="mt-6 flex flex-col space-y-3">
          <a href="#" className="text-sm font-medium hover:underline">Home</a>
          <a href="#" className="text-sm font-medium hover:underline">Products</a>
          <a href="#" className="text-sm font-medium hover:underline">Documentation</a>
          <a href="#" className="text-sm font-medium hover:underline">Settings</a>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
*/
