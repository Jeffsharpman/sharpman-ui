"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Input
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Form Control / Primitive
 *
 * PATTERN
 * -------
 * ForwardRef Native HTML Wrapper (Zero Dependency)
 *
 * DESCRIPTION
 * -----------
 * A lightweight, accessible, and unstyled base input element wrapped with pre-configured
 * design system styling via Tailwind CSS classes. Works seamlessly with standard React
 * state, native HTML forms, and libraries like React Hook Form.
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
   2. COMPONENT
============================================================================= */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use for standard single-line textual inputs (text, email, password, search, url, tel).
✔ Use for standard numerical inputs, dates, and file upload fields.
✔ Use when building form controls that require native accessible keyboard/focus behaviors.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for multi-line text input—use a `<textarea>` or Textarea component instead.
✖ Do NOT use for selecting from a long list of options—use a Select or Combobox component instead.
✖ Do NOT use for toggling a boolean value—use a Checkbox or Switch component instead.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Login / Registration forms.
• Search bars in headers or data table filters.
• Modal dialogue inputs (e.g., editing profile details or renaming files).
• E-commerce checkout fields (address, payment info).

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Basic Uncontrolled Usage:

import { Input } from "@/components/ui/input";

export function SearchField() {
  return (
    <div className="w-full max-w-sm space-y-2">
      <label htmlFor="search" className="text-sm font-medium">
        Search Documentation
      </label>
      <Input
        id="search"
        type="search"
        placeholder="Type a command or search..."
      />
    </div>
  );
}

2. Controlled State Usage:

import React, { useState } from "react";
import { Input } from "@/components/ui/input";

export function ControlledInputExample() {
  const [email, setEmail] = useState("");

  return (
    <div className="w-full max-w-sm space-y-3">
      <Input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="name@example.com"
      />
      <p className="text-xs text-muted-foreground">
        Current value: {email || "Empty"}
      </p>
    </div>
  );
}

3. File Upload & Disabled States:

import { Input } from "@/components/ui/input";

export function InputStates() {
  return (
    <div className="space-y-4 max-w-sm">
      <div>
        <label className="text-sm font-medium block mb-1">Upload Resume</label>
        <Input type="file" />
      </div>

      <div>
        <label className="text-sm font-medium block mb-1">System Identifier</label>
        <Input type="text" value="ID-99021" disabled />
      </div>
    </div>
  );
}
*/