"use client";

import {
  createContext,
  useContext,
  useState,
  useId,
  useRef,
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { ChevronDown } from "lucide-react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & CONTEXTS
============================================================================= */

type AccordionType = "single" | "multiple";

interface AccordionContextValue {
  type: AccordionType;
  collapsible?: boolean;
  value: string[];
  toggleItem: (itemValue: string) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

function useAccordion() {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error(
      "Accordion components must be used within an <Accordion />",
    );
  }
  return context;
}

interface AccordionItemContextValue {
  value: string;
  isOpen: boolean;
  triggerId: string;
  contentId: string;
}

const AccordionItemContext = createContext<AccordionItemContextValue | null>(
  null,
);

function useAccordionItem() {
  const context = useContext(AccordionItemContext);
  if (!context) {
    throw new Error(
      "AccordionTrigger and AccordionContent must be used within an <AccordionItem />",
    );
  }
  return context;
}

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface AccordionSingleProps extends ComponentPropsWithoutRef<"div"> {
  type: "single";
  collapsible?: boolean;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}

export interface AccordionMultipleProps extends ComponentPropsWithoutRef<"div"> {
  type: "multiple";
  collapsible?: boolean;
  defaultValue?: string[];
  value?: string[];
  onValueChange?: (value: string[]) => void;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

/**
 * Accordion (Root Container)
 */
const Accordion = forwardRef<HTMLDivElement, AccordionProps>(
  (
    {
      type,
      collapsible = false,
      defaultValue,
      value: controlledValue,
      onValueChange,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = useState<string[]>(() => {
      if (defaultValue) {
        return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
      }
      return [];
    });

    const isControlled = controlledValue !== undefined;
    const currentValues = isControlled
      ? Array.isArray(controlledValue)
        ? controlledValue
        : controlledValue
          ? [controlledValue]
          : []
      : uncontrolledValue;

    const toggleItem = (itemValue: string) => {
      let nextValues: string[];

      if (type === "single") {
        const isCurrentlyOpen = currentValues.includes(itemValue);
        if (isCurrentlyOpen) {
          nextValues = collapsible ? [] : currentValues;
        } else {
          nextValues = [itemValue];
        }
      } else {
        if (currentValues.includes(itemValue)) {
          nextValues = currentValues.filter((v) => v !== itemValue);
        } else {
          nextValues = [...currentValues, itemValue];
        }
      }

      if (!isControlled) {
        setUncontrolledValue(nextValues);
      }

      if (onValueChange) {
        if (type === "single") {
          (onValueChange as (val: string) => void)(nextValues[0] || "");
        } else {
          (onValueChange as (val: string[]) => void)(nextValues);
        }
      }
    };

    return (
      <AccordionContext.Provider
        value={{ type, collapsible, value: currentValues, toggleItem }}
      >
        <div
          ref={ref}
          data-orientation="vertical"
          className={cn("w-full", className)}
          {...props}
        >
          {children}
        </div>
      </AccordionContext.Provider>
    );
  },
);
Accordion.displayName = "Accordion";

export interface AccordionItemProps extends ComponentPropsWithoutRef<"div"> {
  value: string;
}

/**
 * AccordionItem
 */
const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, className, children, ...props }, ref) => {
    const { value: selectedValues } = useAccordion();
    const isOpen = selectedValues.includes(value);

    const id = useId();
    const triggerId = `accordion-trigger-${id}`;
    const contentId = `accordion-content-${id}`;

    return (
      <AccordionItemContext.Provider
        value={{ value, isOpen, triggerId, contentId }}
      >
        <div
          ref={ref}
          data-state={isOpen ? "open" : "closed"}
          className={cn(className)}
          {...props}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  },
);
AccordionItem.displayName = "AccordionItem";

export interface AccordionTriggerProps extends ComponentPropsWithoutRef<"button"> {
  icon?: ReactNode;
  iconClassName?: string;
  hideIcon?: boolean;
}

/**
 * AccordionTrigger
 */
const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  (
    { className, children, icon, iconClassName, hideIcon = false, ...props },
    ref,
  ) => {
    const { toggleItem } = useAccordion();
    const { value, isOpen, triggerId, contentId } = useAccordionItem();
    const buttonRef = useRef<HTMLButtonElement | null>(null);

    const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
      const triggerContainer = buttonRef.current?.closest(
        '[data-orientation="vertical"]',
      );
      if (!triggerContainer) return;

      const triggers = Array.from(
        triggerContainer.querySelectorAll<HTMLButtonElement>(
          '[data-accordion-trigger="true"]',
        ),
      );
      const index = triggers.indexOf(buttonRef.current!);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const nextIndex = (index + 1) % triggers.length;
        triggers[nextIndex]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prevIndex = (index - 1 + triggers.length) % triggers.length;
        triggers[prevIndex]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        triggers[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        triggers[triggers.length - 1]?.focus();
      }
    };

    return (
      <h3 className="flex w-full">
        <button
          ref={(node) => {
            buttonRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref)
              (
                ref as React.MutableRefObject<HTMLButtonElement | null>
              ).current = node;
          }}
          id={triggerId}
          type="button"
          aria-controls={contentId}
          aria-expanded={isOpen}
          data-state={isOpen ? "open" : "closed"}
          data-accordion-trigger="true"
          onClick={() => toggleItem(value)}
          onKeyDown={handleKeyDown}
          className={cn(
            "flex flex-1 items-center justify-between text-left cursor-pointer outline-none select-none transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            className,
          )}
          {...props}
        >
          {children}
          {!hideIcon && (
            <span
              className={cn(
                "shrink-0 transition-transform duration-200",
                isOpen && "rotate-180",
                iconClassName,
              )}
            >
              {icon || <ChevronDown className="h-4 w-4" />}
            </span>
          )}
        </button>
      </h3>
    );
  },
);
AccordionTrigger.displayName = "AccordionTrigger";

/**
 * AccordionContent
 */
const AccordionContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<"div">
>(({ className, children, ...props }, ref) => {
  const { isOpen, triggerId, contentId } = useAccordionItem();

  return (
    <div
      ref={ref}
      id={contentId}
      role="region"
      aria-labelledby={triggerId}
      data-state={isOpen ? "open" : "closed"}
      className={cn(
        "grid transition-[grid-template-rows] duration-200 ease-out overflow-hidden",
        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
      {...props}
    >
      <div className="overflow-hidden">
        <div className={cn(className)}>{children}</div>
      </div>
    </div>
  );
});
AccordionContent.displayName = "AccordionContent";

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Frequently Asked Questions (FAQ) sections.
✔ Progressive disclosure of complex configuration menus.
✔ Hiding/expanding long content blocks to lower cognitive load.
✔ Multi-level mobile navigation sidebars.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Marketing & Pricing pages (e.g. FAQs).
• User Dashboards (e.g., Settings panels, Filters).
• E-commerce (e.g., Product Specifications, Shipping Details).

---------------------------------------------------------
HOW TO USE (CUSTOM STYLING EXAMPLES)
---------------------------------------------------------

Example 1: Classic Minimalist Accordion (Border Bottom)
------------------------------------------------------
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

export function MinimalAccordion() {
  return (
    <Accordion type="single" collapsible defaultValue="item-1" className="max-w-md space-y-1">
      <AccordionItem value="item-1" className="border-b border-gray-200">
        <AccordionTrigger className="py-4 text-sm font-medium hover:underline text-gray-900">
          What is this component?
        </AccordionTrigger>
        <AccordionContent className="pb-4 text-sm text-gray-600">
          It is an unstyled, pure React accordion component built for complete customization.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

Example 2: Modern Card Style Accordion
------------------------------------------------------
export function CardAccordion() {
  return (
    <Accordion type="multiple" className="max-w-lg space-y-3">
      <AccordionItem value="card-1" className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <AccordionTrigger className="p-4 text-base font-semibold hover:bg-gray-50 transition-colors">
          Can I style it without editing the component file?
        </AccordionTrigger>
        <AccordionContent className="px-4 pb-4 text-sm text-gray-500">
          Yes! All opinionated default styles are removed. You pass your tailwind utility classes directly.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

Example 3: Custom Icons & Custom State Styling
------------------------------------------------------
import { Plus } from "lucide-react";

export function CustomIconAccordion() {
  return (
    <Accordion type="single" collapsible className="space-y-2">
      <AccordionItem value="custom-1" className="rounded-lg bg-slate-900 text-white p-2">
        <AccordionTrigger 
          icon={<Plus className="h-5 w-5 text-indigo-400" />}
          iconClassName="data-[state=open]:rotate-45 transition-transform duration-300"
          className="p-3 font-semibold text-indigo-300"
        >
          Custom Indicator Icon
        </AccordionTrigger>
        <AccordionContent className="p-3 text-slate-300">
          You can inject custom icons and animate them based on data-state attributes!
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
*/
