"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: NavigationMenu
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Navigation / Site Header
 *
 * PATTERN
 * -------
 * Compound Component (Context Provider + Pure React Hover Dropdown Engine)
 *
 * DESCRIPTION
 * -----------
 * A top-level site navigation header with animated dropdown flyout panels.
 * Features customizable hover timers, outside-click detection, and chevron rotation,
 * completely independent of Radix UI, CVA, or Lucide icons.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & SVG ICONS
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/** Pure SVG Chevron Down Icon */
function ChevronDownIcon({ className }: { className?: string }) {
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
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/* =============================================================================
   2. STYLES & CONTEXTS
============================================================================= */

const navigationMenuTriggerStyle =
  "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium cursor-pointer transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed";

interface NavigationMenuContextValue {
  activeValue: string | null;
  setActiveValue: (value: string | null) => void;
  openWithDelay: (value: string) => void;
  closeWithDelay: () => void;
}

const NavigationMenuContext = React.createContext<NavigationMenuContextValue | null>(null);

function useNavigationMenuContext() {
  const context = React.useContext(NavigationMenuContext);
  if (!context) {
    throw new Error("NavigationMenu sub-components must be used within <NavigationMenu />");
  }
  return context;
}

interface ItemContextValue {
  value: string;
  isOpen: boolean;
}

const ItemContext = React.createContext<ItemContextValue | null>(null);

function useItemContext() {
  const context = React.useContext(ItemContext);
  if (!context) {
    throw new Error("NavigationMenuTrigger and NavigationMenuContent must be used within <NavigationMenuItem />");
  }
  return context;
}

/* =============================================================================
   3. COMPONENTS
============================================================================= */

interface NavigationMenuProps extends React.HTMLAttributes<HTMLElement> {
  delayDuration?: number;
}

/**
 * Root Navigation Container
 */
const NavigationMenu = React.forwardRef<HTMLElement, NavigationMenuProps>(
  ({ className, children, delayDuration = 150, ...props }, ref) => {
    const [activeValue, setActiveValue] = React.useState<string | null>(null);
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const navRef = React.useRef<HTMLElement | null>(null);

    React.useImperativeHandle(ref, () => navRef.current as HTMLElement);

    const clearTimer = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };

    const openWithDelay = (value: string) => {
      clearTimer();
      timeoutRef.current = setTimeout(() => setActiveValue(value), delayDuration);
    };

    const closeWithDelay = () => {
      clearTimer();
      timeoutRef.current = setTimeout(() => setActiveValue(null), delayDuration);
    };

    // Close on outside click or Escape key
    React.useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (navRef.current && !navRef.current.contains(e.target as Node)) {
          setActiveValue(null);
        }
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setActiveValue(null);
      };

      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        window.removeEventListener("keydown", handleKeyDown);
        clearTimer();
      };
    }, []);

    return (
      <NavigationMenuContext.Provider
        value={{ activeValue, setActiveValue, openWithDelay, closeWithDelay }}
      >
        <nav
          ref={navRef}
          aria-label="Main Navigation"
          className={cn("relative z-10 flex max-w-max flex-1 items-center justify-center", className)}
          {...props}
        >
          {children}
        </nav>
      </NavigationMenuContext.Provider>
    );
  }
);
NavigationMenu.displayName = "NavigationMenu";

/**
 * List Wrapper for Navigation Items
 */
const NavigationMenuList = React.forwardRef<HTMLUListElement, React.HTMLAttributes<HTMLUListElement>>(
  ({ className, ...props }, ref) => (
    <ul
      ref={ref}
      className={cn("group flex flex-1 list-none items-center justify-center space-x-1", className)}
      {...props}
    />
  )
);
NavigationMenuList.displayName = "NavigationMenuList";

interface NavigationMenuItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  value?: string;
}

/**
 * Individual Item Context Container
 */
const NavigationMenuItem = React.forwardRef<HTMLLIElement, NavigationMenuItemProps>(
  ({ value, children, className, ...props }, ref) => {
    const generatedId = React.useId();
    const itemValue = value || generatedId;
    const { activeValue, openWithDelay, closeWithDelay } = useNavigationMenuContext();
    const isOpen = activeValue === itemValue;

    return (
      <ItemContext.Provider value={{ value: itemValue, isOpen }}>
        <li
          ref={ref}
          className={cn("relative", className)}
          onMouseEnter={() => openWithDelay(itemValue)}
          onMouseLeave={closeWithDelay}
          {...props}
        >
          {children}
        </li>
      </ItemContext.Provider>
    );
  }
);
NavigationMenuItem.displayName = "NavigationMenuItem";

/**
 * Trigger Button for Dropdown Panels
 */
const NavigationMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, onClick, ...props }, ref) => {
  const { value, isOpen } = useItemContext();
  const { activeValue, setActiveValue } = useNavigationMenuContext();

  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={isOpen}
      className={cn(
        navigationMenuTriggerStyle,
        isOpen && "bg-accent/50 text-accent-foreground",
        className
      )}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          setActiveValue(activeValue === value ? null : value);
        }
      }}
      {...props}
    >
      {children}{" "}
      <ChevronDownIcon
        className={cn(
          "relative top-px ml-1 h-3 w-3 transition duration-300",
          isOpen && "rotate-180"
        )}
      />
    </button>
  );
});
NavigationMenuTrigger.displayName = "NavigationMenuTrigger";

/**
 * Dropdown Content Container
 */
const NavigationMenuContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const { isOpen } = useItemContext();

    if (!isOpen) return null;

    return (
      <div
        ref={ref}
        className={cn(
          "absolute left-0 top-full mt-1.5 z-50 min-w-[16rem] overflow-hidden rounded-md border bg-popover p-4 text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
NavigationMenuContent.displayName = "NavigationMenuContent";

/**
 * Navigation Link Wrapper
 */
const NavigationMenuLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement>
>(({ className, ...props }, ref) => (
  <a
    ref={ref}
    className={cn(
      "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
      className
    )}
    {...props}
  />
));
NavigationMenuLink.displayName = "NavigationMenuLink";

/**
 * Decorative Indicator Arrow Component
 */
const NavigationMenuIndicator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { activeValue } = useNavigationMenuContext();
    if (!activeValue) return null;

    return (
      <div
        ref={ref}
        className={cn(
          "absolute top-full z-1 flex h-1.5 items-end justify-center overflow-hidden animate-in fade-in-0",
          className
        )}
        {...props}
      >
        <div className="relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-border shadow-md" />
      </div>
    );
  }
);
NavigationMenuIndicator.displayName = "NavigationMenuIndicator";

/**
 * Viewport Wrapper Component (Included for backward compatibility)
 */
const NavigationMenuViewport = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div className={cn("absolute left-0 top-full flex justify-center")}>
      <div
        ref={ref}
        className={cn(
          "origin-top-center relative mt-1.5 h-auto w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 md:w-auto",
          className
        )}
        {...props}
      />
    </div>
  )
);
NavigationMenuViewport.displayName = "NavigationMenuViewport";

export {
  navigationMenuTriggerStyle,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
};

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use for complex marketing websites with multi-column mega-menus (e.g., Products, Solutions, Resources).
✔ Use for top site headers requiring rich hover cards with icons, descriptions, and feature spotlights.
✔ Use when users expect mouse hover dropdowns that stay visible during cross-item movement.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for simple command or application menus (File/Edit/View)—use `<Menubar />` instead.
✖ Do NOT use for context menus triggered by right-clicking—use `<ContextMenu />` or `<DropdownMenu />`.
✖ Do NOT use on mobile screens—hide this on mobile breakpoints and replace with a Sheet or Drawer menu.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Primary website headers and landing page navigation.
• SaaS platform navigation bars with rich dropdown previews.
• E-commerce category top bars (e.g., Clothing, Electronics, Brands).

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Full Marketing Navigation Example:

import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";

export function HeaderNavigation() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent className="w-[400px] gap-3 p-4 grid grid-cols-1">
            <NavigationMenuLink href="/products/analytics">
              <div className="text-sm font-semibold">Analytics</div>
              <p className="text-xs text-muted-foreground">
                Get real-time insights into user engagement and sales metrics.
              </p>
            </NavigationMenuLink>
            <NavigationMenuLink href="/products/ecommerce">
              <div className="text-sm font-semibold">E-Commerce Engine</div>
              <p className="text-xs text-muted-foreground">
                Scalable checkout, inventory management, and payment routing.
              </p>
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent className="w-[300px] p-2 space-y-1">
            <NavigationMenuLink href="/docs">
              <div className="text-sm font-medium">Documentation</div>
            </NavigationMenuLink>
            <NavigationMenuLink href="/blog">
              <div className="text-sm font-medium">Blog & Guides</div>
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuLink
            href="/pricing"
            className="px-4 py-2 text-sm font-medium hover:bg-accent rounded-md inline-block"
          >
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
*/