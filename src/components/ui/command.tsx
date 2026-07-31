"use client";

import {
  forwardRef,
  createContext,
  useContext,
  useState,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type KeyboardEvent,
  type ChangeEvent,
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

interface CommandItemData {
  id: string;
  value: string;
  disabled?: boolean;
  onSelect?: () => void;
}

interface CommandContextValue {
  search: string;
  setSearch: (value: string) => void;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  registerItem: (item: CommandItemData) => () => void;
  items: CommandItemData[];
  selectItem: (id: string) => void;
}

const CommandContext = createContext<CommandContextValue | null>(null);

function useCommand() {
  const context = useContext(CommandContext);
  if (!context) {
    throw new Error(
      "Command sub-components must be rendered inside <Command />",
    );
  }
  return context;
}

/* =============================================================================
   ICONS (INLINE SVG)
============================================================================= */

const SearchIcon = ({ className }: { className?: string }) => (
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
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

/* =============================================================================
   1. ROOT & DIALOG WRAPPERS
============================================================================= */

export interface CommandProps extends HTMLAttributes<HTMLDivElement> {
  value?: string;
  onValueChange?: (value: string) => void;
}

/**
 * Command
 * Root wrapper initializing search state and item navigation management.
 */
const Command = forwardRef<HTMLDivElement, CommandProps>(
  ({ className, children, value, onValueChange, ...props }, ref) => {
    const [searchState, setSearchState] = useState("");
    const [activeId, setActiveId] = useState<string | null>(null);
    const [items, setItems] = useState<CommandItemData[]>([]);

    const search = value !== undefined ? value : searchState;

    const setSearch = (val: string) => {
      if (value === undefined) {
        setSearchState(val);
      }
      onValueChange?.(val);
    };

    const registerItem = (item: CommandItemData) => {
      setItems((prev) => {
        if (prev.some((i) => i.id === item.id)) return prev;
        return [...prev, item];
      });

      return () => {
        setItems((prev) => prev.filter((i) => i.id !== item.id));
      };
    };

    const selectItem = (id: string) => {
      const target = items.find((i) => i.id === id);
      if (target && !target.disabled) {
        target.onSelect?.();
      }
    };

    return (
      <CommandContext.Provider
        value={{
          search,
          setSearch,
          activeId,
          setActiveId,
          registerItem,
          items,
          selectItem,
        }}
      >
        <div
          ref={ref}
          className={cn(
            "flex h-full w-full flex-col overflow-hidden rounded-md bg-popover text-popover-foreground border shadow-md",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </CommandContext.Provider>
    );
  },
);
Command.displayName = "Command";

export interface CommandDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/**
 * CommandDialog
 * Native modal overlay wrapper for command palettes (`Cmd+K` / `Ctrl+K`).
 */
const CommandDialog = ({
  open,
  onOpenChange,
  children,
}: CommandDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogNode = dialogRef.current;
    if (!dialogNode) return;

    if (open) {
      if (!dialogNode.open) dialogNode.showModal();
    } else {
      if (dialogNode.open) dialogNode.close();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-[15vh] px-4"
      onClick={() => onOpenChange?.(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl bg-popover shadow-2xl border animate-in fade-in-0 zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <Command>{children}</Command>
      </div>
    </div>
  );
};

/* =============================================================================
   2. INPUT & LIST CONTAINERS
============================================================================= */

export interface CommandInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange"
> {
  value?: string;
  onValueChange?: (value: string) => void;
}

/**
 * CommandInput
 * Search input field configured with keyboard traversal listeners.
 */
const CommandInput = forwardRef<HTMLInputElement, CommandInputProps>(
  ({ className, value, onValueChange, onKeyDown, ...props }, ref) => {
    const { search, setSearch, items, activeId, setActiveId, selectItem } =
      useCommand();

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setSearch(val);
      onValueChange?.(val);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;

      const visibleItems = items.filter(
        (i) =>
          !i.disabled && i.value.toLowerCase().includes(search.toLowerCase()),
      );

      if (visibleItems.length === 0) return;

      const currentIndex = visibleItems.findIndex((i) => i.id === activeId);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const nextIndex =
          currentIndex < visibleItems.length - 1 ? currentIndex + 1 : 0;
        setActiveId(visibleItems[nextIndex]?.id || null);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prevIndex =
          currentIndex > 0 ? currentIndex - 1 : visibleItems.length - 1;
        setActiveId(visibleItems[prevIndex]?.id || null);
      } else if (e.key === "Enter" && activeId) {
        e.preventDefault();
        selectItem(activeId);
      }
    };

    return (
      <div className="flex items-center border-b px-3">
        <SearchIcon className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        <input
          ref={ref}
          value={value !== undefined ? value : search}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className={cn(
            "flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        />
      </div>
    );
  },
);
CommandInput.displayName = "CommandInput";

export interface CommandListProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * CommandList
 * Scrollable container for rendered command groups and items.
 */
const CommandList = forwardRef<HTMLDivElement, CommandListProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "max-h-75 overflow-y-auto overflow-x-hidden p-1",
        className,
      )}
      {...props}
    />
  ),
);
CommandList.displayName = "CommandList";

export interface CommandEmptyProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * CommandEmpty
 * Fallback message displayed when zero items match the current search filter.
 */
const CommandEmpty = forwardRef<HTMLDivElement, CommandEmptyProps>(
  ({ className, ...props }, ref) => {
    const { search, items } = useCommand();
    const hasMatches = items.some((item) =>
      item.value.toLowerCase().includes(search.toLowerCase()),
    );

    if (hasMatches) return null;

    return (
      <div
        ref={ref}
        className={cn(
          "py-6 text-center text-sm text-muted-foreground",
          className,
        )}
        {...props}
      />
    );
  },
);
CommandEmpty.displayName = "CommandEmpty";

/* =============================================================================
   3. GROUPS, ITEMS & ACCESSORIES
============================================================================= */

export interface CommandGroupProps extends HTMLAttributes<HTMLDivElement> {
  heading?: ReactNode;
}

/**
 * CommandGroup
 * Labeled container section for organizing related items.
 */
const CommandGroup = forwardRef<HTMLDivElement, CommandGroupProps>(
  ({ className, heading, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("overflow-hidden p-1 text-foreground", className)}
        {...props}
      >
        {heading && (
          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
            {heading}
          </div>
        )}
        {children}
      </div>
    );
  },
);
CommandGroup.displayName = "CommandGroup";

export interface CommandSeparatorProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * CommandSeparator
 * Visual divider line between command groups.
 */
const CommandSeparator = forwardRef<HTMLDivElement, CommandSeparatorProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  ),
);
CommandSeparator.displayName = "CommandSeparator";

export interface CommandItemProps extends HTMLAttributes<HTMLDivElement> {
  disabled?: boolean;
  onSelect?: () => void;
  value?: string;
}

/**
 * CommandItem
 * Selectable menu item supporting filter evaluation and selection state.
 */
const CommandItem = forwardRef<HTMLDivElement, CommandItemProps>(
  (
    { className, children, disabled = false, onSelect, value, ...props },
    ref,
  ) => {
    const { search, activeId, setActiveId, registerItem, selectItem } =
      useCommand();
    const id = useId();
    const itemRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => itemRef.current as HTMLDivElement);

    const stringValue = value || (typeof children === "string" ? children : id);

    useEffect(() => {
      const unregister = registerItem({
        id,
        value: stringValue,
        disabled,
        onSelect,
      });
      return unregister;
    }, [id, stringValue, disabled, onSelect, registerItem]);

    const isMatch = stringValue.toLowerCase().includes(search.toLowerCase());
    if (!isMatch) return null;

    const isSelected = activeId === id;

    return (
      <div
        ref={itemRef}
        role="option"
        aria-selected={isSelected}
        aria-disabled={disabled}
        data-selected={isSelected ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        onClick={() => {
          if (disabled) return;
          selectItem(id);
        }}
        onMouseEnter={() => {
          if (!disabled) setActiveId(id);
        }}
        className={cn(
          "relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors",
          isSelected && "bg-accent text-accent-foreground",
          disabled && "pointer-events-none opacity-50 cursor-not-allowed",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
CommandItem.displayName = "CommandItem";

export interface CommandShortcutProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * CommandShortcut
 * Label component displaying keyboard shortcut combinations.
 */
const CommandShortcut = ({ className, ...props }: CommandShortcutProps) => {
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
CommandShortcut.displayName = "CommandShortcut";

/* =============================================================================
   EXPORTS
============================================================================= */

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
};

/* =============================================================================
   IMPLEMENTATION GUIDE
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Use to construct global application command palettes (`Cmd+K` / `Ctrl+K`).
✔ Use for searchable inline autocomplete dropdowns (combobox pattern).
✔ Use for fast keyboard-first filtering across actions and navigation trees.

✖ NOT TO USE for simple non-searchable menus (use `<DropdownMenu />`).
✖ NOT TO USE for basic form selects with fixed options (use `<Select />`).

---------------------------------------------------------
HOW TO USE (Usage Examples)
---------------------------------------------------------

Example 1: Embedded Inline Command Menu
---------------------------------------------------------
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

export function InlineCommandMenu() {
  return (
    <Command className="rounded-lg border shadow-md md:min-w-[450px]">
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem onSelect={() => alert("Calendar selected")}>
            <span>Calendar</span>
          </CommandItem>
          <CommandItem onSelect={() => alert("Calculator selected")}>
            <span>Calculator</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem onSelect={() => alert("Profile selected")}>
            <span>Profile</span>
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

Example 2: Global Modal Command Palette (Cmd+K / Ctrl+K)
---------------------------------------------------------
import { useState, useEffect } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";

export function CommandPaletteDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <>
      <p className="text-sm text-muted-foreground">
        Press{" "}
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          <span>⌘</span>K
        </kbd>
      </p>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Quick Links">
            <CommandItem onSelect={() => setOpen(false)}>
              <span>Billing</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
*/
