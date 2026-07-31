"use client";

import * as React from "react";

// Local Class Name Utility
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* =============================================================================
   1. CONTEXT & TYPES
============================================================================= */

interface TooltipContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  delayDuration: number;
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null);

function useTooltipContext() {
  const context = React.useContext(TooltipContext);
  if (!context) {
    throw new Error("Tooltip sub-components must be used within a <Tooltip />");
  }
  return context;
}

export interface TooltipProviderProps {
  children: React.ReactNode;
  delayDuration?: number;
}

/**
 * Global provider to share default delay configuration across tooltips.
 */
export const TooltipProvider: React.FC<TooltipProviderProps> = ({
  children,
  delayDuration = 200,
}) => {
  return (
    <TooltipProviderContext.Provider value={{ delayDuration }}>
      {children}
    </TooltipProviderContext.Provider>
  );
};

const TooltipProviderContext = React.createContext<{ delayDuration: number }>({
  delayDuration: 200,
});

/* =============================================================================
   2. ROOT & TRIGGER COMPONENTS
============================================================================= */

export interface TooltipProps {
  children: React.ReactNode;
  delayDuration?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const Tooltip: React.FC<TooltipProps> = ({
  children,
  delayDuration: delayProp,
  open: controlledOpen,
  onOpenChange,
}) => {
  const providerContext = React.useContext(TooltipProviderContext);
  const delayDuration = delayProp ?? providerContext.delayDuration;

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const triggerRef = React.useRef<HTMLElement | null>(null);

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  return (
    <TooltipContext.Provider
      value={{ open, setOpen, triggerRef, delayDuration }}
    >
      {children}
    </TooltipContext.Provider>
  );
};

export interface TooltipTriggerProps extends React.HTMLAttributes<HTMLElement> {
  asChild?: boolean;
}

export const TooltipTrigger = React.forwardRef<
  HTMLElement,
  TooltipTriggerProps
>(({ children, asChild = false, className, ...props }, ref) => {
  const { setOpen, triggerRef, delayDuration } = useTooltipContext();
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const combinedRef = React.useCallback(
    (node: HTMLElement | null) => {
      (triggerRef as React.MutableRefObject<HTMLElement | null>).current = node;
      if (typeof ref === "function") ref(node);
      else if (ref)
        (ref as React.MutableRefObject<HTMLElement | null>).current = node;
    },
    [ref, triggerRef],
  );

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    props.onMouseEnter?.(e);
    if (e.defaultPrevented) return;
    timerRef.current = setTimeout(() => {
      setOpen(true);
    }, delayDuration);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    props.onMouseLeave?.(e);
    if (timerRef.current) clearTimeout(timerRef.current);
    setOpen(false);
  };

  const handleFocus = (e: React.FocusEvent<HTMLElement>) => {
    props.onFocus?.(e);
    if (!e.defaultPrevented) {
      setOpen(true);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    props.onBlur?.(e);
    setOpen(false);
  };

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerProps = {
    ref: combinedRef,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onFocus: handleFocus,
    onBlur: handleBlur,
    className: cn("inline-block", className),
    ...props,
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      ref: combinedRef,
      onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
        (children as any).props.onMouseEnter?.(e);
        handleMouseEnter(e);
      },
      onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
        (children as any).props.onMouseLeave?.(e);
        handleMouseLeave(e);
      },
      onFocus: (e: React.FocusEvent<HTMLElement>) => {
        (children as any).props.onFocus?.(e);
        handleFocus(e);
      },
      onBlur: (e: React.FocusEvent<HTMLElement>) => {
        (children as any).props.onBlur?.(e);
        handleBlur(e);
      },
    });
  }

  return <span {...triggerProps}>{children}</span>;
});
TooltipTrigger.displayName = "TooltipTrigger";

/* =============================================================================
   3. CONTENT COMPONENT (WITH PORTAL & POSITIONING)
============================================================================= */

export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
}

export const TooltipContent = React.forwardRef<
  HTMLDivElement,
  TooltipContentProps
>(({ className, side = "top", sideOffset = 6, children, ...props }, ref) => {
  const { open, triggerRef } = useTooltipContext();
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = React.useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });

  const combinedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      contentRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref)
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    },
    [ref],
  );

  const updatePosition = React.useCallback(() => {
    if (!triggerRef.current || !contentRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    let top = 0;
    let left = 0;

    switch (side) {
      case "top":
        top = triggerRect.top - contentRect.height - sideOffset;
        left = triggerRect.left + (triggerRect.width - contentRect.width) / 2;
        break;
      case "bottom":
        top = triggerRect.bottom + sideOffset;
        left = triggerRect.left + (triggerRect.width - contentRect.width) / 2;
        break;
      case "left":
        top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
        left = triggerRect.left - contentRect.width - sideOffset;
        break;
      case "right":
        top = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
        left = triggerRect.right + sideOffset;
        break;
    }

    setCoords({
      top: top + window.scrollY,
      left: left + window.scrollX,
    });
  }, [side, sideOffset, triggerRef]);

  React.useLayoutEffect(() => {
    if (open) {
      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [open, updatePosition]);

  if (!open) return null;

  return (
    <div
      ref={combinedRef}
      role="tooltip"
      style={{
        position: "absolute",
        top: `${coords.top}px`,
        left: `${coords.left}px`,
      }}
      className={cn(
        "z-50 overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground shadow-md transition-opacity duration-150 animate-in fade-in-0 zoom-in-95",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});
TooltipContent.displayName = "TooltipContent";

/* ============================================================================
 WHEN, WHERE, AND HOW TO USE THIS TOOLTIP COMPONENT
 ============================================================================

 WHEN TO USE IT:
 ---------------
 - Use to provide brief, contextual hints or supplemental information when a user
   hovers over or focuses on an interactive element (e.g., icon buttons, truncated text).
 - Ideal for projects avoiding Radix Primitives or third-party UI dependencies.

 WHERE TO USE IT:
 ----------------
 - Navigation bars, action toolbars, status indicators, and data grid icons.

 HOW TO USE IT:
 --------------
 1. Copy this entire file into your components directory (e.g., `components/tooltip.tsx`).
 2. Wrap interactive triggers inside `<Tooltip>` and `<TooltipTrigger>`:

 ```tsx
 import {
   TooltipProvider,
   Tooltip,
   TooltipTrigger,
   TooltipContent,
 } from "./tooltip";

 export function HeaderActions() {
   return (
     <TooltipProvider delayDuration={150}>
       <Tooltip>
         <TooltipTrigger asChild>
           <button className="p-2 border rounded-md hover:bg-muted">
             ➕
           </button>
         </TooltipTrigger>
         <TooltipContent side="top">
           <span>Create new document</span>
         </TooltipContent>
       </Tooltip>
     </TooltipProvider>
   );
 }
 ```
*/
