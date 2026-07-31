"use client";

import * as React from "react";
import * as ReactDOM from "react-dom";

/**
 * =============================================================================
 * COMPONENT: Popover
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Overlay / Floating Content
 *
 * PATTERN
 * -------
 * Compound Component (Context Provider + Portal Engine)
 *
 * DESCRIPTION
 * -----------
 * A lightweight, accessible popover floating panel triggered by a button click.
 * Handles toggle state, click-outside dismissal, Escape key handling, and positioning
 * completely independent of `@radix-ui/react-popover`.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & CONTEXT
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

interface PopoverContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

function usePopoverContext() {
  const context = React.useContext(PopoverContext);
  if (!context) {
    throw new Error("Popover sub-components must be used within <Popover />");
  }
  return context;
}

/* =============================================================================
   2. COMPONENTS
============================================================================= */

interface PopoverProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Root Popover Provider & Controller
 */
const Popover: React.FC<PopoverProps> = ({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      const nextOpen = typeof value === "function" ? value(open) : value;
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlled, open, onOpenChange],
  );

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);

  // Close on outside click or Escape key press
  React.useEffect(() => {
    if (!open) return;

    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        contentRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  return (
    <PopoverContext.Provider value={{ open, setOpen, triggerRef, contentRef }}>
      {children}
    </PopoverContext.Provider>
  );
};

/**
 * Button or element that toggles Popover visibility
 */
const PopoverTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, onClick, ...props }, ref) => {
  const { open, setOpen, triggerRef } = usePopoverContext();

  React.useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);

  return (
    <button
      ref={triggerRef}
      type="button"
      aria-expanded={open}
      className={cn("cursor-pointer", className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          setOpen((prev) => !prev);
        }
      }}
      {...props}
    />
  );
});
PopoverTrigger.displayName = "PopoverTrigger";

/**
 * Optional Anchor element wrapper (For positioning alignment)
 */
const PopoverAnchor = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("inline-block", className)} {...props} />
));
PopoverAnchor.displayName = "PopoverAnchor";

interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: "start" | "center" | "end";
  sideOffset?: number;
}

/**
 * Floating Content Panel rendered in React Portal
 */
const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  (
    { className, align = "center", sideOffset = 4, children, style, ...props },
    ref,
  ) => {
    const { open, triggerRef, contentRef } = usePopoverContext();
    const [mounted, setMounted] = React.useState(false);
    const [coords, setCoords] = React.useState<{ top: number; left: number }>({
      top: 0,
      left: 0,
    });

    React.useEffect(() => {
      setMounted(true);
    }, []);

    React.useImperativeHandle(ref, () => contentRef.current as HTMLDivElement);

    // Dynamic positioning based on trigger element location
    React.useLayoutEffect(() => {
      if (!open || !triggerRef.current || !contentRef.current) return;

      const triggerRect = triggerRef.current.getBoundingClientRect();
      const contentRect = contentRef.current.getBoundingClientRect();

      let top = triggerRect.bottom + window.scrollY + sideOffset;
      let left = triggerRect.left + window.scrollX;

      if (align === "center") {
        left =
          triggerRect.left +
          window.scrollX +
          triggerRect.width / 2 -
          contentRect.width / 2;
      } else if (align === "end") {
        left = triggerRect.right + window.scrollX - contentRect.width;
      }

      setCoords({ top, left });
    }, [open, align, sideOffset]);

    if (!open || !mounted) return null;

    const alignClasses = {
      start: "origin-top-left",
      center: "origin-top",
      end: "origin-top-right",
    };

    return ReactDOM.createPortal(
      <div
        ref={contentRef}
        role="dialog"
        tabIndex={-1}
        style={{
          position: "absolute",
          top: `${coords.top}px`,
          left: `${coords.left}px`,
          ...style,
        }}
        className={cn(
          "z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none animate-in fade-in-0 zoom-in-95",
          alignClasses[align],
          className,
        )}
        {...props}
      >
        {children}
      </div>,
      document.body,
    );
  },
);
PopoverContent.displayName = "PopoverContent";

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use for rich interactive card overlays triggered on click (e.g., date pickers, color pickers, user info cards).
✔ Use when the floating panel contains form elements, buttons, or editable inputs.
✔ Use when explicit user dismissal (clicking outside or pressing Escape) is expected.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for simple hover-only text hints—use a Tooltip instead.
✖ Do NOT use for action pickers/menus—use a DropdownMenu instead.
✖ Do NOT use for full-screen modal overlays—use a Dialog or Sheet instead.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Date Range Selector triggers.
• User profile popover cards on avatar click.
• Filter configuration menus in data tables.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. User Card Popover Example:

import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

export function UserProfilePopover() {
  return (
    <Popover>
      <PopoverTrigger className="rounded-full bg-accent p-2 text-sm font-medium">
        Open Profile
      </PopoverTrigger>
      <PopoverContent align="center" className="w-80">
        <div className="space-y-2">
          <h4 className="font-medium text-sm">User Details</h4>
          <p className="text-xs text-muted-foreground">
            Manage profile settings and account preferences directly from here.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
*/
