"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Drawer
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Overlay / Bottom Sheet
 *
 * PATTERN
 * -------
 * Compound Components / Zero Dependencies
 *
 * DESCRIPTION
 * -----------
 * A lightweight, accessible, zero-dependency bottom sheet / drawer component built with
 * pure React, Tailwind CSS, and standard DOM dialog accessibility patterns.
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
   2. TYPES & INTERFACES
============================================================================= */

export interface DrawerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

export interface DrawerTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export interface DrawerPortalProps {
  children?: React.ReactNode;
}

export interface DrawerCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export interface DrawerOverlayProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface DrawerContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface DrawerHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface DrawerFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface DrawerTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export interface DrawerDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

/* =============================================================================
   3. CONTEXT & ROOT COMPONENTS
============================================================================= */

interface DrawerContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DrawerContext = React.createContext<DrawerContextValue | null>(null);

function useDrawerContext() {
  const context = React.useContext(DrawerContext);
  if (!context) {
    throw new Error("Drawer sub-components must be used within a <Drawer />");
  }
  return context;
}

/**
 * Drawer Root
 */
const Drawer = ({
  open: controlledOpen,
  onOpenChange,
  children,
}: DrawerProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (value: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(value);
      }
      onOpenChange?.(value);
    },
    [isControlled, onOpenChange],
  );

  return (
    <DrawerContext.Provider value={{ open, setOpen }}>
      {children}
    </DrawerContext.Provider>
  );
};
Drawer.displayName = "Drawer";

/**
 * DrawerTrigger
 */
const DrawerTrigger = React.forwardRef<HTMLButtonElement, DrawerTriggerProps>(
  ({ onClick, children, className, ...props }, ref) => {
    const { setOpen } = useDrawerContext();

    return (
      <button
        ref={ref}
        type="button"
        className={cn("inline-flex items-center justify-center", className)}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            setOpen(true);
          }
        }}
        {...props}
      >
        {children}
      </button>
    );
  },
);
DrawerTrigger.displayName = "DrawerTrigger";

/**
 * DrawerPortal
 */
const DrawerPortal = ({ children }: DrawerPortalProps) => {
  return <>{children}</>;
};
DrawerPortal.displayName = "DrawerPortal";

/**
 * DrawerClose
 */
const DrawerClose = React.forwardRef<HTMLButtonElement, DrawerCloseProps>(
  ({ onClick, children, className, ...props }, ref) => {
    const { setOpen } = useDrawerContext();

    return (
      <button
        ref={ref}
        type="button"
        className={cn("inline-flex items-center justify-center", className)}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            setOpen(false);
          }
        }}
        {...props}
      >
        {children}
      </button>
    );
  },
);
DrawerClose.displayName = "DrawerClose";

/* =============================================================================
   4. OVERLAY & CONTENT PANELS
============================================================================= */

/**
 * DrawerOverlay
 */
const DrawerOverlay = React.forwardRef<HTMLDivElement, DrawerOverlayProps>(
  ({ className, onClick, ...props }, ref) => {
    const { open, setOpen } = useDrawerContext();

    if (!open) return null;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-50 bg-black/80 transition-opacity animate-in fade-in-0",
          className,
        )}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            setOpen(false);
          }
        }}
        {...props}
      />
    );
  },
);
DrawerOverlay.displayName = "DrawerOverlay";

/**
 * DrawerContent
 */
const DrawerContent = React.forwardRef<HTMLDivElement, DrawerContentProps>(
  ({ className, children, ...props }, ref) => {
    const { open, setOpen } = useDrawerContext();

    React.useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [open, setOpen]);

    if (!open) return null;

    return (
      <DrawerPortal>
        <DrawerOverlay />
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-[10px] border bg-background p-6 shadow-lg transition-transform duration-300 animate-in slide-in-from-bottom",
            className,
          )}
          {...props}
        >
          <div className="mx-auto -mt-2 mb-4 h-1.5 w-20 rounded-full bg-muted" />
          {children}
        </div>
      </DrawerPortal>
    );
  },
);
DrawerContent.displayName = "DrawerContent";

/* =============================================================================
   5. LAYOUT CONTAINERS & TYPOGRAPHY
============================================================================= */

/**
 * DrawerHeader
 */
const DrawerHeader = ({ className, ...props }: DrawerHeaderProps) => (
  <div
    className={cn("grid gap-1.5 p-4 text-center sm:text-left", className)}
    {...props}
  />
);
DrawerHeader.displayName = "DrawerHeader";

/**
 * DrawerFooter
 */
const DrawerFooter = ({ className, ...props }: DrawerFooterProps) => (
  <div
    className={cn("mt-auto flex flex-col gap-2 p-4", className)}
    {...props}
  />
);
DrawerFooter.displayName = "DrawerFooter";

/**
 * DrawerTitle
 */
const DrawerTitle = React.forwardRef<HTMLHeadingElement, DrawerTitleProps>(
  ({ className, ...props }, ref) => (
    <h2
      ref={ref}
      className={cn(
        "text-lg font-semibold leading-none tracking-tight",
        className,
      )}
      {...props}
    />
  ),
);
DrawerTitle.displayName = "DrawerTitle";

/**
 * DrawerDescription
 */
const DrawerDescription = React.forwardRef<
  HTMLParagraphElement,
  DrawerDescriptionProps
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
DrawerDescription.displayName = "DrawerDescription";

/* =============================================================================
   EXPORTS
============================================================================= */

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};

/* =============================================================================
   IMPLEMENTATION GUIDE
============================================================================= */

/*
---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Use as a mobile-friendly alternative to a centered Modal/Dialog for bottom-up actions.
✔ Use for action sheets, selection lists, rapid quick-input forms, or sharing menus.
✔ Use when zero-dependency, lightweight, pure React code is required without heavy drag libraries.

✖ NOT TO USE for deep, multi-step navigation flows.
✖ NOT TO USE on large desktop viewports where centered modals or popovers provide cleaner interactions.

---------------------------------------------------------
HOW TO USE (Usage Examples)
---------------------------------------------------------

1. Uncontrolled Basic Drawer:

import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";

export function BasicDrawerExample() {
  return (
    <Drawer>
      <DrawerTrigger className="px-4 py-2 bg-primary text-primary-foreground rounded-md">
        Open Drawer
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Quick Actions</DrawerTitle>
          <DrawerDescription>
            Choose an option from the menu below.
          </DrawerDescription>
        </DrawerHeader>

        <div className="p-4 space-y-2">
          <button className="w-full text-left p-2 rounded hover:bg-muted">Option 1</button>
          <button className="w-full text-left p-2 rounded hover:bg-muted">Option 2</button>
        </div>

        <DrawerFooter>
          <DrawerClose className="px-4 py-2 border rounded-md">
            Cancel
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

2. Controlled Drawer State:

export function ControlledDrawerExample() {
  const [open, setOpen] = React.useState(false);

  return (
    <div>
      <button onClick={() => setOpen(true)}>Open Programmatically</button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Controlled Drawer</DrawerTitle>
          </DrawerHeader>
          <DrawerFooter>
            <button onClick={() => setOpen(false)}>Confirm & Close</button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
*/

/* =============================================================================
   FUTURE IMPROVEMENTS
============================================================================= */

/**
 * □ Add pointer-event touch drag gestures (`onTouchStart`, `onTouchMove`) for swipe-to-dismiss.
 * □ Support customizable slide directions (`bottom`, `top`, `left`, `right`).
 * □ Integrate explicit Focus Trap hooks for keyboard navigation accessibility.
 */
