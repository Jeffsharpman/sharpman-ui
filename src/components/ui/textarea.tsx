import * as React from "react";

// Local Class Name Utility
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* =============================================================================
   1. COMPONENT IMPLEMENTATION
============================================================================= */

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-15 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

/* ============================================================================
 WHEN, WHERE, AND HOW TO USE THIS TEXTAREA COMPONENT
 ============================================================================

 WHEN TO USE IT:
 ---------------
 - Use for multi-line text input fields where users need to write descriptions,
   feedback, bio information, or longer comments.
 - Ideal for form setups requiring accessible, self-contained UI primitives.

 WHERE TO USE IT:
 ----------------
 - Contact forms, user feedback dialogs, profile edit pages, and comment sections.

 HOW TO USE IT:
 --------------
 1. Copy this file into your components folder (e.g., `components/textarea.tsx`).
 2. Import and use like a standard HTML `<textarea>`:

 ```tsx
 import { Textarea } from "./textarea";

 export function FeedbackForm() {
   return (
     <div className="grid w-full gap-1.5">
       <label htmlFor="message" className="text-sm font-medium">Your Message</label>
       <Textarea id="message" placeholder="Type your message here..." rows="{4}"/>
     </div>
   );
 }
 ```
*/
