"use client";

import * as React from "react";

// Local Class Name Utility
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* =============================================================================
   1. TYPES & INTERFACES
============================================================================= */

export type ToastType = "default" | "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  type?: ToastType;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
  cancel?: {
    label: string;
    onClick?: () => void;
  };
}

/* =============================================================================
   2. GLOBAL STATE ENGINE (EVENT EMITTER)
============================================================================= */

type ToastListener = (toasts: Toast[]) => void;
let toastsStore: Toast[] = [];
const listeners = new Set<ToastListener>();

function emitChange() {
  listeners.forEach((listener) => listener([...toastsStore]));
}

export const toast = {
  custom: (toastData: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: Toast = {
      id,
      duration: 4000,
      type: "default",
      ...toastData,
    };
    toastsStore = [newToast, ...toastsStore];
    emitChange();
    return id;
  },
  success: (
    title: React.ReactNode,
    options?: Partial<Omit<Toast, "id" | "title" | "type">>,
  ) => toast.custom({ title, type: "success", ...options }),
  error: (
    title: React.ReactNode,
    options?: Partial<Omit<Toast, "id" | "title" | "type">>,
  ) => toast.custom({ title, type: "error", ...options }),
  info: (
    title: React.ReactNode,
    options?: Partial<Omit<Toast, "id" | "title" | "type">>,
  ) => toast.custom({ title, type: "info", ...options }),
  warning: (
    title: React.ReactNode,
    options?: Partial<Omit<Toast, "id" | "title" | "type">>,
  ) => toast.custom({ title, type: "warning", ...options }),
  dismiss: (id?: string) => {
    if (id) {
      toastsStore = toastsStore.filter((t) => t.id !== id);
    } else {
      toastsStore = [];
    }
    emitChange();
  },
};

/* =============================================================================
   3. TOASTER CONTAINER COMPONENT
============================================================================= */

export interface ToasterProps extends React.HTMLAttributes<HTMLDivElement> {
  position?:
    | "top-left"
    | "top-right"
    | "top-center"
    | "bottom-left"
    | "bottom-right"
    | "bottom-center";
}

export function Toaster({
  position = "bottom-right",
  className,
  ...props
}: ToasterProps) {
  const [toasts, setToasts] = React.useState<Toast[]>(toastsStore);

  React.useEffect(() => {
    listeners.add(setToasts);
    return () => {
      listeners.delete(setToasts);
    };
  }, []);

  const removeToast = React.useCallback((id: string) => {
    toast.dismiss(id);
  }, []);

  const positionClasses = {
    "top-left": "top-4 left-4 items-start",
    "top-right": "top-4 right-4 items-end",
    "top-center": "top-4 left-1/2 -translate-x-1/2 items-center",
    "bottom-left": "bottom-4 left-4 items-start",
    "bottom-right": "bottom-4 right-4 items-end",
    "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 items-center",
  };

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        "pointer-events-none fixed z-50 flex max-h-screen w-full max-w-105 flex-col gap-2 p-4 transition-all duration-300",
        positionClasses[position],
        className,
      )}
      {...props}
    >
      {toasts.map((toastItem) => (
        <ToastItem
          key={toastItem.id}
          toast={toastItem}
          onDismiss={removeToast}
        />
      ))}
    </div>
  );
}

/* =============================================================================
   4. INDIVIDUAL TOAST ITEM COMPONENT
============================================================================= */

interface ToastItemProps {
  toast: Toast;
  onDismiss: (id: string) => void;
}

function ToastItem({ toast: t, onDismiss }: ToastItemProps) {
  const [isLeaving, setIsLeaving] = React.useState(false);

  const handleDismiss = React.useCallback(() => {
    setIsLeaving(true);
    setTimeout(() => {
      onDismiss(t.id);
    }, 150);
  }, [onDismiss, t.id]);

  React.useEffect(() => {
    if (!t.duration || t.duration === Infinity) return;
    const timer = setTimeout(handleDismiss, t.duration);
    return () => clearTimeout(timer);
  }, [t.duration, handleDismiss]);

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border bg-background p-4 pr-8 shadow-lg transition-all duration-200 ease-in-out",
        isLeaving
          ? "scale-95 opacity-0"
          : "animate-in fade-in-0 slide-in-from-bottom-2",
        t.type === "error" && "border-destructive/50 text-destructive",
        t.type === "success" && "border-green-500/50 text-foreground",
        t.type === "warning" && "border-amber-500/50 text-foreground",
      )}
    >
      <div className="grid gap-1">
        {t.title && <div className="text-sm font-semibold">{t.title}</div>}
        {t.description && (
          <div className="text-xs text-muted-foreground">{t.description}</div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {t.action && (
          <button
            onClick={() => {
              t.action?.onClick();
              handleDismiss();
            }}
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {t.action.label}
          </button>
        )}
        {t.cancel && (
          <button
            onClick={() => {
              t.cancel?.onClick?.();
              handleDismiss();
            }}
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-md bg-muted px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/80 focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {t.cancel.label}
          </button>
        )}
      </div>

      {/* Dismiss Button */}
      <button
        onClick={handleDismiss}
        className="absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-1 focus:ring-ring"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
}

/* ============================================================================
 WHEN, WHERE, AND HOW TO USE THIS TOASTER COMPONENT
 ============================================================================

 WHEN TO USE IT:
 ---------------
 - Use to trigger asynchronous, temporary notifications/toast alerts
   (e.g., successful API calls, form submit alerts, background errors).
 - Completely replaces `sonner` with a zero-dependency local event-driven implementation.

 WHERE TO USE IT:
 ----------------
 - Place `<Toaster />` once at the root level of your layout (`layout.tsx` or `App.tsx`).
 - Trigger toasts from anywhere in component logic or utility functions via `toast`.

 HOW TO USE IT:
 --------------
 1. Copy this file into your components folder (e.g., `components/toaster.tsx`).
 2. Add `<Toaster />` to your root app structure:

 ```tsx
 import { Toaster } from "@/components/sonner";

 export default function RootLayout({ children }: { children: React.ReactNode }) {
   return (
     <html lang="en">
       <body>
         {children}
         <Toaster position="bottom-right"/>
       </body>
     </html>
   );
 }
 ```

 3. Import `toast` anywhere in your code:

 ```tsx
 import { toast } from "@/components/toaster";

 export function SubmitButton() {
   const handleSubmit = () => {
     toast.success("Changes saved successfully!", {
       description: "Your profile details have been updated.",
       action: {
         label: "Undo",
         onClick: () => console.log("Undo clicked"),
       },
     });
   };

   return <button onClick={handleSubmit}>Save Changes</button>;
 }
 ```
*/
