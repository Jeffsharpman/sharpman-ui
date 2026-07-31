"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Menubar
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Navigation / Top-Level Application Menu
 *
 * PATTERN
 * -------
 * Compound Components / Zero External Dependencies
 *
 * DESCRIPTION
 * -----------
 * A desktop-style application navigation menu bar (e.g., File, Edit, View).
 * Built with pure React context, standard DOM event listeners, built-in SVG icons,
 * and Tailwind CSS without relying on Radix UI or external icon libraries.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & SVG ICONS
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/** Pure SVG Checkmark Icon */
const CheckIcon = ({ className }: { className?: string }) => (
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
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/** Pure SVG Chevron Right Icon */
const ChevronRightIcon = ({ className }: { className?: string }) => (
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
    <path d="m9 18 6-6-6-6" />
  </svg>
);

/** Pure SVG Circle Icon */
const CircleIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <circle cx="12" cy="12" r="6" />
  </svg>
);

/* =============================================================================
   2. CONTEXTS & TYPES
============================================================================= */

interface MenubarContextValue {
  activeMenu: string | null;
  setActiveMenu: (id: string | null) => void;
  menubarRef: React.RefObject<HTMLDivElement | null>;
}

const MenubarContext = React.createContext<MenubarContextValue | null>(null);

function useMenubarContext() {
  const context = React.useContext(MenubarContext);
  if (!context) {
    throw new Error("Menubar sub-components must be used within <Menubar />");
  }
  return context;
}

interface MenuContextValue {
  id: string;
  isOpen: boolean;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

function useMenuContext() {
  const context = React.useContext(MenuContext);
  if (!context) {
    throw new Error("MenubarTrigger and MenubarContent must be used within <MenubarMenu />");
  }
  return context;
}

interface RadioGroupContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

interface SubMenuContextValue {
  subOpen: boolean;
  setSubOpen: (open: boolean) => void;
}

const SubMenuContext = React.createContext<SubMenuContextValue | null>(null);

/* =============================================================================
   3. COMPONENTS
============================================================================= */

/**
 * Menubar Root Wrapper
 */
const Menubar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const [activeMenu, setActiveMenu] = React.useState<string | null>(null);
    const internalRef = React.useRef<HTMLDivElement | null>(null);

    React.useImperativeHandle(ref, () => internalRef.current as HTMLDivElement);

    // Global click-outside & Escape key handlers
    React.useEffect(() => {
      if (!activeMenu) return;

      const handleClickOutside = (e: MouseEvent) => {
        if (internalRef.current && !internalRef.current.contains(e.target as Node)) {
          setActiveMenu(null);
        }
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setActiveMenu(null);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }, [activeMenu]);

    return (
      <MenubarContext.Provider value={{ activeMenu, setActiveMenu, menubarRef: internalRef }}>
        <div
          ref={internalRef}
          role="menubar"
          className={cn(
            "flex h-9 items-center space-x-1 rounded-md border bg-background p-1 shadow-sm select-none",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </MenubarContext.Provider>
    );
  }
);
Menubar.displayName = "Menubar";

/**
 * Individual Menu Instance inside Menubar
 */
interface MenubarMenuProps {
  value?: string;
  children?: React.ReactNode;
}

function MenubarMenu({ value, children }: MenubarMenuProps) {
  const generatedId = React.useId();
  const id = value || generatedId;
  const { activeMenu } = useMenubarContext();
  const isOpen = activeMenu === id;

  return (
    <MenuContext.Provider value={{ id, isOpen }}>
      <div className="relative inline-block text-left">{children}</div>
    </MenuContext.Provider>
  );
}

/**
 * Menubar Trigger Button
 */
const MenubarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, onClick, onMouseEnter, children, ...props }, ref) => {
  const { id, isOpen } = useMenuContext();
  const { activeMenu, setActiveMenu } = useMenubarContext();

  return (
    <button
      ref={ref}
      type="button"
      role="menuitem"
      aria-expanded={isOpen}
      aria-haspopup="true"
      className={cn(
        "flex cursor-default select-none items-center rounded-sm px-3 py-1 text-sm font-medium outline-none focus:bg-accent focus:text-accent-foreground",
        isOpen && "bg-accent text-accent-foreground",
        className
      )}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          setActiveMenu(isOpen ? null : id);
        }
      }}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        // Switch menu automatically if another menu is already open
        if (activeMenu !== null && activeMenu !== id) {
          setActiveMenu(id);
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
});
MenubarTrigger.displayName = "MenubarTrigger";

/**
 * Menubar Dropdown Content
 */
interface MenubarContentProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: "start" | "center" | "end";
}

const MenubarContent = React.forwardRef<HTMLDivElement, MenubarContentProps>(
  ({ className, align = "start", children, ...props }, ref) => {
    const { isOpen } = useMenuContext();

    if (!isOpen) return null;

    const alignmentClasses = {
      start: "left-0",
      center: "left-1/2 -translate-x-1/2",
      end: "right-0",
    };

    return (
      <div
        ref={ref}
        role="menu"
        tabIndex={-1}
        className={cn(
          "absolute top-full z-50 mt-1.5 min-w-48 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95",
          alignmentClasses[align],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
MenubarContent.displayName = "MenubarContent";

/**
 * Menubar Standard Menu Item
 */
interface MenubarItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  inset?: boolean;
}

const MenubarItem = React.forwardRef<HTMLButtonElement, MenubarItemProps>(
  ({ className, inset, disabled, onClick, children, ...props }, ref) => {
    const { setActiveMenu } = useMenubarContext();

    return (
      <button
        ref={ref}
        role="menuitem"
        disabled={disabled}
        className={cn(
          "relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
          inset && "pl-8",
          className
        )}
        onClick={(e) => {
          if (disabled) return;
          onClick?.(e);
          if (!e.defaultPrevented) {
            setActiveMenu(null);
          }
        }}
        {...props}
      >
        {children}
      </button>
    );
  }
);
MenubarItem.displayName = "MenubarItem";

/**
 * Menubar Checkbox Item
 */
interface MenubarCheckboxItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

const MenubarCheckboxItem = React.forwardRef<HTMLButtonElement, MenubarCheckboxItemProps>(
  ({ className, children, checked = false, onCheckedChange, onClick, ...props }, ref) => {
    const { setActiveMenu } = useMenubarContext();

    return (
      <button
        ref={ref}
        role="menuitemcheckbox"
        aria-checked={checked}
        className={cn(
          "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            onCheckedChange?.(!checked);
            setActiveMenu(null);
          }
        }}
        {...props}
      >
        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
          {checked && <CheckIcon className="h-4 w-4" />}
        </span>
        {children}
      </button>
    );
  }
);
MenubarCheckboxItem.displayName = "MenubarCheckboxItem";

/**
 * Menubar Radio Group & Radio Item
 */
interface MenubarRadioGroupProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children?: React.ReactNode;
}

function MenubarRadioGroup({ value, onValueChange, children }: MenubarRadioGroupProps) {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <div role="group">{children}</div>
    </RadioGroupContext.Provider>
  );
}

interface MenubarRadioItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

const MenubarRadioItem = React.forwardRef<HTMLButtonElement, MenubarRadioItemProps>(
  ({ className, children, value, onClick, ...props }, ref) => {
    const radioContext = React.useContext(RadioGroupContext);
    const { setActiveMenu } = useMenubarContext();
    const isSelected = radioContext?.value === value;

    return (
      <button
        ref={ref}
        role="menuitemradio"
        aria-checked={isSelected}
        className={cn(
          "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            radioContext?.onValueChange?.(value);
            setActiveMenu(null);
          }
        }}
        {...props}
      >
        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
          {isSelected && <CircleIcon className="h-2.5 w-2.5" />}
        </span>
        {children}
      </button>
    );
  }
);
MenubarRadioItem.displayName = "MenubarRadioItem";

/**
 * Menubar Sub-Menu Components
 */
function MenubarSub({ children }: { children?: React.ReactNode }) {
  const [subOpen, setSubOpen] = React.useState(false);

  return (
    <SubMenuContext.Provider value={{ subOpen, setSubOpen }}>
      <div
        className="relative"
        onMouseEnter={() => setSubOpen(true)}
        onMouseLeave={() => setSubOpen(false)}
      >
        {children}
      </div>
    </SubMenuContext.Provider>
  );
}

interface MenubarSubTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  inset?: boolean;
}

const MenubarSubTrigger = React.forwardRef<HTMLButtonElement, MenubarSubTriggerProps>(
  ({ className, inset, children, ...props }, ref) => {
    const subContext = React.useContext(SubMenuContext);

    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          "flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent",
          subContext?.subOpen && "bg-accent text-accent-foreground",
          inset && "pl-8",
          className
        )}
        onClick={() => subContext?.setSubOpen(!subContext.subOpen)}
        {...props}
      >
        {children}
        <ChevronRightIcon className="ml-auto h-4 w-4" />
      </button>
    );
  }
);
MenubarSubTrigger.displayName = "MenubarSubTrigger";

const MenubarSubContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const subContext = React.useContext(SubMenuContext);

  if (!subContext?.subOpen) return null;

  return (
    <div
      ref={ref}
      role="menu"
      className={cn(
        "absolute left-full top-0 z-50 ml-1 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});
MenubarSubContent.displayName = "MenubarSubContent";

/**
 * Helper Layout Components
 */
function MenubarGroup({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("py-1", className)} role="group" {...props} />;
}

function MenubarPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

const MenubarLabel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className)}
    {...props}
  />
));
MenubarLabel.displayName = "MenubarLabel";

const MenubarSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("-mx-1 my-1 h-px bg-muted", className)} {...props} />
));
MenubarSeparator.displayName = "MenubarSeparator";

const MenubarShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn("ml-auto text-xs tracking-widest text-muted-foreground", className)}
    {...props}
  />
);
MenubarShortcut.displayName = "MenubarShortcut";

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
};

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use for top-level desktop application toolbars (e.g., File, Edit, View, Window, Help).
✔ Use in desktop-oriented web applications like rich text editors, design canvases, or IDE interfaces.
✔ Use when users expect mouse-over quick-switching between neighboring menus.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use as a main website navigation header (use an accessible navbar with standard links instead).
✖ Do NOT use on mobile-first applications where desktop menu bars create layout crampedness (use a hamburger drawer instead).

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Top sticky headers of complex web suites (e.g., CMS editors, dashboard control panels).
• Graphic software / Photo editors (e.g., File -> Export, Edit -> Undo).
• Code management or terminal tools in the browser.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Full Application Menubar Example:

import {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
} from "@/components/ui/menubar";
import React, { useState } from "react";

export function AppMenubarExample() {
  const [showBookmarks, setShowBookmarks] = useState(true);
  const [profile, setProfile] = useState("personal");

  return (
    <Menubar>
      <MenubarMenu value="file">
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent align="start">
          <MenubarItem onClick={() => alert("New Tab")}>
            New Tab <MenubarShortcut>⌘T</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={() => alert("New Window")}>
            New Window <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Share</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>Email Link</MenubarItem>
              <MenubarItem>Messages</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem>Print... <MenubarShortcut>⌘P</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu value="edit">
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent align="start">
          <MenubarItem>Undo <MenubarShortcut>⌘Z</MenubarShortcut></MenubarItem>
          <MenubarItem>Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut></MenubarItem>
          <MenubarSeparator />
          <MenubarItem>Cut</MenubarItem>
          <MenubarItem>Copy</MenubarItem>
          <MenubarItem>Paste</MenubarItem>
        </MenubarContent>
      </MenubarMenu>

      <MenubarMenu value="view">
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent align="start">
          <MenubarCheckboxItem
            checked={showBookmarks}
            onCheckedChange={setShowBookmarks}
          >
            Always Show Bookmarks Bar
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup value={profile} onValueChange={setProfile}>
            <MenubarRadioItem value="personal">Personal Profile</MenubarRadioItem>
            <MenubarRadioItem value="work">Work Profile</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
*/