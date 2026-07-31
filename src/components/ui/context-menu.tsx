"use client";

import {
  forwardRef,
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
  type MouseEvent,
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

interface Position {
  x: number;
  y: number;
}

interface ContextMenuContextValue {
  open: boolean;
  position: Position;
  setOpen: (open: boolean) => void;
  setPosition: (pos: Position) => void;
  closeMenu: () => void;
}

const ContextMenuContext = createContext<ContextMenuContextValue | null>(null);

function useContextMenu() {
  const context = useContext(ContextMenuContext);
  if (!context) {
    throw new Error(
      "ContextMenu sub-components must be rendered within a <ContextMenu /> parent.",
    );
  }
  return context;
}

interface SubMenuContextValue {
  openSub: boolean;
  setOpenSub: (open: boolean) => void;
}

const SubMenuContext = createContext<SubMenuContextValue | null>(null);

interface RadioGroupContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

/* =============================================================================
   INLINE SVG ICONS
============================================================================= */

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
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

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
   1. PRIMITIVE ROOTS & GROUPS
============================================================================= */

interface ContextMenuProps {
  children?: ReactNode;
}

/**
 * ContextMenu
 * Root controller managing state and cursor positions.
 */
const ContextMenu = ({ children }: ContextMenuProps) => {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });

  const closeMenu = () => setOpen(false);

  return (
    <ContextMenuContext.Provider
      value={{ open, position, setOpen, setPosition, closeMenu }}
    >
      <div className="relative inline-block w-full">{children}</div>
    </ContextMenuContext.Provider>
  );
};

interface ContextMenuTriggerProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

/**
 * ContextMenuTrigger
 * Right-click area wrapping targeted elements.
 */
const ContextMenuTrigger = forwardRef<HTMLDivElement, ContextMenuTriggerProps>(
  ({ className, children, onContextMenu, ...props }, ref) => {
    const { setOpen, setPosition } = useContextMenu();

    const handleContextMenu = (e: MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      onContextMenu?.(e);

      setPosition({ x: e.clientX, y: e.clientY });
      setOpen(true);
    };

    return (
      <div
        ref={ref}
        onContextMenu={handleContextMenu}
        className={cn("select-none", className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);
ContextMenuTrigger.displayName = "ContextMenuTrigger";

interface ContextMenuGroupProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * ContextMenuGroup
 * Logical group wrapper for menu items.
 */
const ContextMenuGroup = forwardRef<HTMLDivElement, ContextMenuGroupProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} role="group" className={cn("p-1", className)} {...props} />
  ),
);
ContextMenuGroup.displayName = "ContextMenuGroup";

interface ContextMenuPortalProps {
  children?: ReactNode;
}

/**
 * ContextMenuPortal
 * Render pass-through wrapper for custom portal implementations.
 */
const ContextMenuPortal = ({ children }: ContextMenuPortalProps) => {
  return <>{children}</>;
};

interface ContextMenuSubProps {
  children?: ReactNode;
}

/**
 * ContextMenuSub
 * Root state container for nested submenus.
 */
const ContextMenuSub = ({ children }: ContextMenuSubProps) => {
  const [openSub, setOpenSub] = useState(false);

  return (
    <SubMenuContext.Provider value={{ openSub, setOpenSub }}>
      <div className="relative">{children}</div>
    </SubMenuContext.Provider>
  );
};

interface ContextMenuRadioGroupProps extends HTMLAttributes<HTMLDivElement> {
  value?: string;
  onValueChange?: (value: string) => void;
}

/**
 * ContextMenuRadioGroup
 * Container enforcing single selection across radio choices.
 */
const ContextMenuRadioGroup = forwardRef<
  HTMLDivElement,
  ContextMenuRadioGroupProps
>(({ className, value, onValueChange, children, ...props }, ref) => (
  <RadioGroupContext.Provider value={{ value, onValueChange }}>
    <div
      ref={ref}
      role="radiogroup"
      className={cn("p-1", className)}
      {...props}
    >
      {children}
    </div>
  </RadioGroupContext.Provider>
));
ContextMenuRadioGroup.displayName = "ContextMenuRadioGroup";

/* =============================================================================
   2. SUBMENU COMPONENTS
============================================================================= */

interface ContextMenuSubTriggerProps extends HTMLAttributes<HTMLDivElement> {
  inset?: boolean;
  disabled?: boolean;
}

/**
 * ContextMenuSubTrigger
 * Menu item triggering an adjacent nested submenu flyout.
 */
const ContextMenuSubTrigger = forwardRef<
  HTMLDivElement,
  ContextMenuSubTriggerProps
>(({ className, inset, disabled, children, ...props }, ref) => {
  const subContext = useContext(SubMenuContext);

  return (
    <div
      ref={ref}
      role="menuitem"
      aria-haspopup="true"
      aria-expanded={subContext?.openSub}
      aria-disabled={disabled}
      onMouseEnter={() => !disabled && subContext?.setOpenSub(true)}
      className={cn(
        "flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
        disabled && "pointer-events-none opacity-50",
        inset && "pl-8",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto h-4 w-4 opacity-60" />
    </div>
  );
});
ContextMenuSubTrigger.displayName = "ContextMenuSubTrigger";

interface ContextMenuSubContentProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * ContextMenuSubContent
 * Floating container for submenu items.
 */
const ContextMenuSubContent = forwardRef<
  HTMLDivElement,
  ContextMenuSubContentProps
>(({ className, children, ...props }, ref) => {
  const subContext = useContext(SubMenuContext);

  if (!subContext?.openSub) return null;

  return (
    <div
      ref={ref}
      role="menu"
      onMouseLeave={() => subContext.setOpenSub(false)}
      className={cn(
        "absolute left-full top-0 z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});
ContextMenuSubContent.displayName = "ContextMenuSubContent";

/* =============================================================================
   3. MAIN CONTENT CONTAINER
============================================================================= */

interface ContextMenuContentProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * ContextMenuContent
 * Floating context panel positioned dynamically at current cursor coordinates.
 */
const ContextMenuContent = forwardRef<HTMLDivElement, ContextMenuContentProps>(
  ({ className, children, ...props }, ref) => {
    const { open, position, closeMenu } = useContextMenu();
    const menuRef = useRef<HTMLDivElement>(null);

    const setRefs = (node: HTMLDivElement | null) => {
      menuRef.current = node;

      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    useEffect(() => {
      const handleClickOutside = (e: globalThis.MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
          closeMenu();
        }
      };

      const handleKeyDown = (e: globalThis.KeyboardEvent) => {
        if (e.key === "Escape") closeMenu();
      };

      if (open) {
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
      }

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [open, closeMenu]);

    if (!open) return null;

    return (
      <div
        ref={setRefs}
        role="menu"
        style={{
          position: "fixed",
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
        className={cn(
          "z-50 min-w-32 overflow-y-auto overflow-x-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in-80 zoom-in-95",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
ContextMenuContent.displayName = "ContextMenuContent";

/* =============================================================================
   4. INTERACTIVE ITEMS & CONTROLS
============================================================================= */

interface ContextMenuItemProps extends HTMLAttributes<HTMLDivElement> {
  inset?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

/**
 * ContextMenuItem
 * Actionable menu item.
 */
const ContextMenuItem = forwardRef<HTMLDivElement, ContextMenuItemProps>(
  ({ className, inset, disabled, onSelect, onClick, ...props }, ref) => {
    const { closeMenu } = useContextMenu();

    const handleClick = (e: MouseEvent<HTMLDivElement>) => {
      if (disabled) return;
      onClick?.(e);
      onSelect?.();
      closeMenu();
    };

    return (
      <div
        ref={ref}
        role="menuitem"
        aria-disabled={disabled}
        onClick={handleClick}
        className={cn(
          "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
          disabled && "pointer-events-none opacity-50",
          inset && "pl-8",
          className,
        )}
        {...props}
      />
    );
  },
);
ContextMenuItem.displayName = "ContextMenuItem";

interface ContextMenuCheckboxItemProps extends HTMLAttributes<HTMLDivElement> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
}

/**
 * ContextMenuCheckboxItem
 * Toggleable menu item displaying a checkmark indicator when active.
 */
const ContextMenuCheckboxItem = forwardRef<
  HTMLDivElement,
  ContextMenuCheckboxItemProps
>(
  (
    {
      className,
      children,
      checked = false,
      onCheckedChange,
      disabled,
      onClick,
      ...props
    },
    ref,
  ) => {
    const { closeMenu } = useContextMenu();

    const handleClick = (e: MouseEvent<HTMLDivElement>) => {
      if (disabled) return;
      onClick?.(e);
      onCheckedChange?.(!checked);
      closeMenu();
    };

    return (
      <div
        ref={ref}
        role="menuitemcheckbox"
        aria-checked={checked}
        aria-disabled={disabled}
        onClick={handleClick}
        className={cn(
          "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
          disabled && "pointer-events-none opacity-50",
          className,
        )}
        {...props}
      >
        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
          {checked && <CheckIcon className="h-4 w-4" />}
        </span>
        {children}
      </div>
    );
  },
);
ContextMenuCheckboxItem.displayName = "ContextMenuCheckboxItem";

interface ContextMenuRadioItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
}

/**
 * ContextMenuRadioItem
 * Radio option item displaying a circular bullet indicator when selected.
 */
const ContextMenuRadioItem = forwardRef<
  HTMLDivElement,
  ContextMenuRadioItemProps
>(({ className, children, value, disabled, onClick, ...props }, ref) => {
  const radioGroup = useContext(RadioGroupContext);
  const { closeMenu } = useContextMenu();

  const isChecked = radioGroup?.value === value;

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    onClick?.(e);
    radioGroup?.onValueChange?.(value);
    closeMenu();
  };

  return (
    <div
      ref={ref}
      role="menuitemradio"
      aria-checked={isChecked}
      aria-disabled={disabled}
      onClick={handleClick}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {isChecked && <CircleIcon className="h-2 w-2" />}
      </span>
      {children}
    </div>
  );
});
ContextMenuRadioItem.displayName = "ContextMenuRadioItem";

/* =============================================================================
   5. DECORATIVE & ACCESSORY ELEMENTS
============================================================================= */

interface ContextMenuLabelProps extends HTMLAttributes<HTMLDivElement> {
  inset?: boolean;
}

/**
 * ContextMenuLabel
 * Static non-interactive title for a context section group.
 */
const ContextMenuLabel = forwardRef<HTMLDivElement, ContextMenuLabelProps>(
  ({ className, inset, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "px-2 py-1.5 text-sm font-semibold text-foreground",
        inset && "pl-8",
        className,
      )}
      {...props}
    />
  ),
);
ContextMenuLabel.displayName = "ContextMenuLabel";

interface ContextMenuSeparatorProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * ContextMenuSeparator
 * Visual divider line between context sections.
 */
const ContextMenuSeparator = forwardRef<
  HTMLDivElement,
  ContextMenuSeparatorProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    role="separator"
    className={cn("-mx-1 my-1 h-px bg-border", className)}
    {...props}
  />
));
ContextMenuSeparator.displayName = "ContextMenuSeparator";

interface ContextMenuShortcutProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * ContextMenuShortcut
 * Right-aligned label displaying keyboard shortcut hints.
 */
const ContextMenuShortcut = ({
  className,
  ...props
}: ContextMenuShortcutProps) => {
  return (
    <span
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
};
ContextMenuShortcut.displayName = "ContextMenuShortcut";

/* =============================================================================
   EXPORTS
============================================================================= */

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};

export type {
  ContextMenuProps,
  ContextMenuTriggerProps,
  ContextMenuContentProps,
  ContextMenuItemProps,
  ContextMenuCheckboxItemProps,
  ContextMenuRadioItemProps,
  ContextMenuLabelProps,
  ContextMenuSeparatorProps,
  ContextMenuShortcutProps,
  ContextMenuGroupProps,
  ContextMenuPortalProps,
  ContextMenuSubProps,
  ContextMenuSubContentProps,
  ContextMenuSubTriggerProps,
  ContextMenuRadioGroupProps,
};

/* =============================================================================
   IMPLEMENTATION GUIDE
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Use to offer quick, contextual secondary actions when right-clicking elements (table rows, file trees, canvas targets).
✔ Use for desktop application interfaces to accelerate power-user navigation workflows.

✖ NOT TO USE as the sole entry point for core primary app features (mobile tap compatibility).
✖ NOT TO USE for left-click dropdown menus (use `<DropdownMenu />` instead).

---------------------------------------------------------
HOW TO USE (Usage Examples)
---------------------------------------------------------

Example 1: Basic Right-Click Context Area
---------------------------------------------------------
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

export function BasicContextMenu() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-[150px] w-[300px] items-center justify-center rounded-md border border-dashed text-sm">
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-64">
        <ContextMenuItem inset onSelect={() => alert("Back clicked")}>
          Back
          <ContextMenuShortcut>⌘[</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem inset disabled>
          Forward
          <ContextMenuShortcut>⌘]</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger inset>More Tools</ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-48">
            <ContextMenuItem onSelect={() => alert("Saved")}>
              Save Page As...
              <ContextMenuShortcut>⇧⌘S</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>Developer Tools</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}

Example 2: Advanced Context Menu with Checkbox & Radio Items
---------------------------------------------------------
import { useState } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

export function AdvancedContextMenu() {
  const [bookmarks, setBookmarks] = useState(true);
  const [person, setPerson] = useState("joshua");

  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-[150px] w-[300px] items-center justify-center rounded-md border text-sm">
        Right click for options
      </ContextMenuTrigger>
      <ContextMenuContent className="w-64">
        <ContextMenuCheckboxItem
          checked={bookmarks}
          onCheckedChange={setBookmarks}
        >
          Show Bookmarks Bar
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuLabel inset>People</ContextMenuLabel>
        <ContextMenuRadioGroup value={person} onValueChange={setPerson}>
          <ContextMenuRadioItem value="joshua">Joshua Oyenuga</ContextMenuRadioItem>
          <ContextMenuRadioItem value="sharpman">Sharpman</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
*/
