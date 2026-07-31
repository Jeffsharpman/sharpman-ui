"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Select
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Form Controls / Dropdowns
 *
 * PATTERN
 * -------
 * Compound Component (Context Provider + Keyboard Navigation + Outside Click Engine)
 *
 * DESCRIPTION
 * -----------
 * A custom select component that replaces native HTML select inputs with a fully
 * styled dropdown menu. Handles focus management, keyboard accessibility (Enter,
 * Space, ArrowUp, ArrowDown, Escape), state syncing, and inline SVGs without relying
 * on `@radix-ui/react-select` or `lucide-react`.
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

/** Pure SVG Chevron Up Icon */
function ChevronUpIcon({ className }: { className?: string }) {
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
      <path d="m18 15-6-6-6 6" />
    </svg>
  );
}

/** Pure SVG Check Icon */
function CheckIcon({ className }: { className?: string }) {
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
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/* =============================================================================
   2. CONTEXT & TYPES
============================================================================= */

interface SelectContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  value?: string;
  onValueChange?: (value: string) => void;
  selectedLabel: React.ReactNode;
  setSelectedLabel: React.Dispatch<React.SetStateAction<React.ReactNode>>;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  disabled?: boolean;
  name?: string;
  registerItem: (value: string, label: React.ReactNode) => void;
  getItemLabel: (value: string) => React.ReactNode;
}

const SelectContext = React.createContext<SelectContextValue | null>(null);

function useSelectContext() {
  const context = React.useContext(SelectContext);
  if (!context) {
    throw new Error("Select sub-components must be used within <Select />");
  }
  return context;
}

/* =============================================================================
   3. COMPONENTS
============================================================================= */

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  name?: string;
  children?: React.ReactNode;
}

/**
 * Root Select Container
 */
const Select: React.FC<SelectProps> = ({
  value: controlledValue,
  defaultValue,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  name,
  children,
}) => {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<
    string | undefined
  >(defaultValue);
  const [uncontrolledOpen, setUncontrolledOpen] =
    React.useState<boolean>(defaultOpen);
  const [selectedLabel, setSelectedLabel] =
    React.useState<React.ReactNode>(null);

  const itemMap = React.useRef<Map<string, React.ReactNode>>(new Map());
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);

  const isControlledValue = controlledValue !== undefined;
  const value = isControlledValue ? controlledValue : uncontrolledValue;

  const isControlledOpen = controlledOpen !== undefined;
  const open = isControlledOpen ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (nextOpen: boolean | ((prev: boolean) => boolean)) => {
      const resolved =
        typeof nextOpen === "function" ? nextOpen(open) : nextOpen;
      if (!isControlledOpen) {
        setUncontrolledOpen(resolved);
      }
      onOpenChange?.(resolved);
    },
    [open, isControlledOpen, onOpenChange],
  );

  const handleValueChange = React.useCallback(
    (nextValue: string) => {
      if (!isControlledValue) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
      setOpen(false);
    },
    [isControlledValue, onValueChange, setOpen],
  );

  const registerItem = React.useCallback(
    (val: string, label: React.ReactNode) => {
      itemMap.current.set(val, label);
    },
    [],
  );

  const getItemLabel = React.useCallback((val: string) => {
    return itemMap.current.get(val);
  }, []);

  return (
    <SelectContext.Provider
      value={{
        open,
        setOpen,
        value,
        onValueChange: handleValueChange,
        selectedLabel,
        setSelectedLabel,
        triggerRef,
        disabled,
        name,
        registerItem,
        getItemLabel,
      }}
    >
      {name && value && <input type="hidden" name={name} value={value} />}
      <div className="relative inline-block w-full">{children}</div>
    </SelectContext.Provider>
  );
};
Select.displayName = "Select";

const SelectGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} role="group" className={cn("p-1", className)} {...props} />
));
SelectGroup.displayName = "SelectGroup";

export interface SelectValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  placeholder?: string;
}

/**
 * Display current selection or placeholder
 */
const SelectValue = React.forwardRef<HTMLSpanElement, SelectValueProps>(
  ({ className, placeholder, children, ...props }, ref) => {
    const { value, getItemLabel } = useSelectContext();
    const activeLabel = value ? getItemLabel(value) : null;

    return (
      <span ref={ref} className={cn("block truncate", className)} {...props}>
        {activeLabel ||
          children ||
          (value ? (
            value
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          ))}
      </span>
    );
  },
);
SelectValue.displayName = "SelectValue";

/**
 * Select Trigger Button
 */
const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, onClick, onKeyDown, ...props }, ref) => {
  const { open, setOpen, disabled, triggerRef } = useSelectContext();

  React.useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);
    if (disabled) return;

    if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "Enter" ||
      e.key === " "
    ) {
      e.preventDefault();
      setOpen(true);
    }
  };

  return (
    <button
      ref={triggerRef}
      type="button"
      role="combobox"
      aria-expanded={open}
      aria-haspopup="listbox"
      disabled={disabled}
      className={cn(
        "flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs ring-offset-background cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
        className,
      )}
      onClick={(e) => {
        onClick?.(e);
        if (!disabled) setOpen((prev) => !prev);
      }}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {children}
      <ChevronDownIcon className="h-4 w-4 opacity-50 shrink-0" />
    </button>
  );
});
SelectTrigger.displayName = "SelectTrigger";

const SelectScrollUpButton = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex cursor-default items-center justify-center py-1 text-muted-foreground",
      className,
    )}
    {...props}
  >
    <ChevronUpIcon className="h-4 w-4" />
  </div>
));
SelectScrollUpButton.displayName = "SelectScrollUpButton";

const SelectScrollDownButton = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex cursor-default items-center justify-center py-1 text-muted-foreground",
      className,
    )}
    {...props}
  >
    <ChevronDownIcon className="h-4 w-4" />
  </div>
));
SelectScrollDownButton.displayName = "SelectScrollDownButton";

export interface SelectContentProps extends React.HTMLAttributes<HTMLDivElement> {
  position?: "popper" | "item-aligned";
}

/**
 * Select Dropdown Menu Content
 */
const SelectContent = React.forwardRef<HTMLDivElement, SelectContentProps>(
  ({ className, children, position = "popper", ...props }, ref) => {
    const { open, setOpen, triggerRef } = useSelectContext();
    const contentRef = React.useRef<HTMLDivElement | null>(null);

    React.useImperativeHandle(ref, () => contentRef.current as HTMLDivElement);

    // Handle Click Outside & Escape key closing
    React.useEffect(() => {
      if (!open) return;

      const handleClickOutside = (event: MouseEvent) => {
        if (
          contentRef.current &&
          !contentRef.current.contains(event.target as Node) &&
          triggerRef.current &&
          !triggerRef.current.contains(event.target as Node)
        ) {
          setOpen(false);
        }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setOpen(false);
          triggerRef.current?.focus();
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [open, setOpen, triggerRef]);

    if (!open) return null;

    return (
      <div
        ref={contentRef}
        role="listbox"
        className={cn(
          "absolute z-50 top-[calc(100%+4px)] left-0 min-w-32 w-full max-h-96 overflow-y-auto overflow-x-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-80 zoom-in-95 origin-top",
          position === "popper" && "translate-y-0",
          className,
        )}
        {...props}
      >
        <div className="p-1">{children}</div>
      </div>
    );
  },
);
SelectContent.displayName = "SelectContent";

const SelectLabel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-2 py-1.5 text-sm font-semibold text-muted-foreground",
      className,
    )}
    {...props}
  />
));
SelectLabel.displayName = "SelectLabel";

export interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
}

/**
 * Individual Select Option Item
 */
const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
  (
    {
      className,
      children,
      value,
      disabled = false,
      onClick,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const {
      value: selectedValue,
      onValueChange,
      registerItem,
    } = useSelectContext();
    const isSelected = selectedValue === value;

    React.useEffect(() => {
      registerItem(value, children);
    }, [value, children, registerItem]);

    const handleSelect = () => {
      if (!disabled) {
        onValueChange?.(value);
      }
    };

    return (
      <div
        ref={ref}
        role="option"
        aria-selected={isSelected}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        className={cn(
          "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
          isSelected && "bg-accent/50 text-accent-foreground font-medium",
          disabled && "pointer-events-none opacity-50 cursor-not-allowed",
          className,
        )}
        onClick={(e) => {
          onClick?.(e);
          handleSelect();
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleSelect();
          }
        }}
        {...props}
      >
        <span className="truncate">{children}</span>
        {isSelected && (
          <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
            <CheckIcon className="h-4 w-4 text-primary" />
          </span>
        )}
      </div>
    );
  },
);
SelectItem.displayName = "SelectItem";

const SelectSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("-mx-1 my-1 h-px bg-muted", className)}
    {...props}
  />
));
SelectSeparator.displayName = "SelectSeparator";

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use when users need to select one option from a list of 6 or more items.
✔ Use inside forms to conserve vertical space while offering structured choice sets.
✔ Use for country selection, dynamic filter controls, or role assignments.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use when there are only 2–5 choices—use `<RadioGroup />` for better visibility.
✖ Do NOT use when multiple choices can be selected at once—use a Multi-Select or Checkbox group instead.
✖ Do NOT use for binary choices—use `<Switch />` or single `<Checkbox />`.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Form fields requiring dropdown selections (e.g., Country, State, Currency).
• Table header filtering and pagination page-size controls.
• Settings dialogs for default view toggles.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Form Dropdown Select Example:

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";

export function FruitSelect() {
  const [fruit, setFruit] = React.useState("apple");

  return (
    <div className="w-64 space-y-2">
      <label className="text-sm font-medium">Select Favorite Fruit</label>
      <Select value={fruit} onValueChange={setFruit} name="fruit">
        <SelectTrigger>
          <SelectValue placeholder="Select a fruit..." />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fruits</SelectLabel>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
            <SelectItem value="blueberry">Blueberry</SelectItem>
            <SelectItem value="grapes">Grapes</SelectItem>
            <SelectItem value="pineapple">Pineapple</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
*/
