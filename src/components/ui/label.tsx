"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Label
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Form Control / Typography Primitives
 *
 * PATTERN
 * -------
 * ForwardRef Native HTML `<label>` Wrapper (Zero External Dependencies)
 *
 * DESCRIPTION
 * -----------
 * An accessible label component that renders a standard HTML `<label>` element.
 * Automatically handles peer-disabled cursor states and opacities via Tailwind CSS
 * whenever form inputs are disabled.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & STYLES
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

const baseLabelStyles =
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70";

/* =============================================================================
   2. COMPONENT
============================================================================= */

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(baseLabelStyles, className)}
      {...props}
    />
  )
);
Label.displayName = "Label";

export { Label };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use to provide accessible text labels for inputs, checkboxes, switches, and textareas.
✔ Use when clicking text should automatically focus or activate its associated input (`htmlFor`).
✔ Use in form layouts alongside standard form controls to maintain uniform typography.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for general headings or paragraph text—use `<h1>`-`<h6>` or `<p>` elements instead.
✖ Do NOT use as a standalone button or trigger element—use `<button>` instead.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Form groups (placing above or beside `<Input />`, `<Textarea />`, or `<Select />`).
• Checkbox and Radio lists (placing next to individual option inputs).
• Settings and preferences cards (placing next to `<Switch />` controls).

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Basic Form Input Binding:

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export function SimpleInputExample() {
  return (
    <div className="grid w-full max-w-sm items-center gap-1.5">
      <Label htmlFor="email">Email address</Label>
      <Input type="email" id="email" placeholder="Email" />
    </div>
  );
}

2. Usage with Peer Disabled States (Automatic Opacity/Cursor handling):

export function DisabledStateExample() {
  return (
    <div className="grid w-full max-w-sm items-center gap-1.5">
      <input
        type="text"
        id="username"
        disabled
        className="peer flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1"
      />
      <Label htmlFor="username">Username</Label>
    </div>
  );
}

3. Inline Checkbox Labeling:

export function CheckboxLabelExample() {
  return (
    <div className="flex items-center space-x-2">
      <input type="checkbox" id="terms" className="peer" />
      <Label htmlFor="terms" className="cursor-pointer">
        Accept terms and conditions
      </Label>
    </div>
  );
}
*/