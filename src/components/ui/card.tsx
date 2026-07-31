"use client";

import {
  forwardRef,
  isValidElement,
  cloneElement,
  type HTMLAttributes,
  type ElementType,
} from "react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & VARIANTS
============================================================================= */

export type CardVariant =
  | "default"
  | "interactive"
  | "outline"
  | "subtle"
  | "glass";

const cardVariants: Record<CardVariant, string> = {
  default: "bg-card text-card-foreground border border-border/60 shadow-sm",
  interactive:
    "bg-card text-card-foreground border border-border/60 shadow-sm transition-all duration-200 hover:border-border hover:shadow-md hover:-translate-y-0.5 cursor-pointer active:translate-y-0",
  outline:
    "bg-transparent text-card-foreground border-2 border-border shadow-none",
  subtle:
    "bg-muted/40 text-card-foreground border border-border/40 shadow-none",
  glass:
    "bg-background/80 backdrop-blur-md text-card-foreground border border-border/50 shadow-sm",
};

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

/**
 * Card Root Container
 */
const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card"
      data-variant={variant}
      className={cn(
        "rounded-xl transition-colors",
        cardVariants[variant],
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

/**
 * CardHeader Container
 */
const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-header"
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  ),
);
CardHeader.displayName = "CardHeader";

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: ElementType;
  asChild?: boolean;
}

/**
 * CardTitle Heading Element
 */
const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  (
    { className, as: Component = "h3", asChild = false, children, ...props },
    ref,
  ) => {
    const titleClasses = cn(
      "font-semibold leading-none tracking-tight text-foreground text-lg",
      className,
    );

    if (asChild && isValidElement(children)) {
      return cloneElement(children as React.ReactElement<any>, {
        ref,
        className: cn(titleClasses, (children.props as any).className),
        ...props,
      });
    }

    return (
      <Component
        ref={ref}
        data-slot="card-title"
        className={titleClasses}
        {...props}
      >
        {children}
      </Component>
    );
  },
);
CardTitle.displayName = "CardTitle";

export interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  asChild?: boolean;
}

/**
 * CardDescription Muted Subtext Container
 */
const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, asChild = false, children, ...props }, ref) => {
    const descClasses = cn("text-sm text-muted-foreground", className);

    if (asChild && isValidElement(children)) {
      return cloneElement(children as React.ReactElement<any>, {
        ref,
        className: cn(descClasses, (children.props as any).className),
        ...props,
      });
    }

    return (
      <p
        ref={ref}
        data-slot="card-description"
        className={descClasses}
        {...props}
      >
        {children}
      </p>
    );
  },
);
CardDescription.displayName = "CardDescription";

/**
 * CardContent Body Container
 */
const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-content"
      className={cn("p-6 pt-0", className)}
      {...props}
    />
  ),
);
CardContent.displayName = "CardContent";

/**
 * CardFooter Actions Container
 */
const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn("flex items-center p-6 pt-0", className)}
      {...props}
    />
  ),
);
CardFooter.displayName = "CardFooter";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
};

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Grouping related data, analytics, settings panels, or media preview elements.
✔ Constructing list items, grid cards, or dashboard overview blocks.
✔ Framing interactive click targets with elevation feedback (`variant="interactive"`).

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• High-level summary metrics on main dashboards.
• Product, user, or repository items in grid layouts.
• Step-by-step onboarding panels or modal content wrappers.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: Standard Action Card
------------------------------------------------------
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function StandardCardExample() {
  return (
    <Card className="w-[350px]">
      <CardHeader>
        <CardTitle as="h2">Create Project</CardTitle>
        <CardDescription>Deploy your new project in one click.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Your project configuration details and settings form will go here.
        </p>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline">Cancel</Button>
        <Button>Deploy</Button>
      </CardFooter>
    </Card>
  );
}

Example 2: Interactive Grid Items
------------------------------------------------------
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function InteractiveCardGridExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card variant="interactive">
        <CardHeader>
          <CardTitle>Analytics Overview</CardTitle>
          <CardDescription>View live traffic and conversion rate metrics.</CardDescription>
        </CardHeader>
      </Card>

      <Card variant="interactive">
        <CardHeader>
          <CardTitle>Team Settings</CardTitle>
          <CardDescription>Manage user roles, invites, and workspace permissions.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

Example 3: Dashboard Metric Card (Compact Layout)
------------------------------------------------------
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DollarSign } from "lucide-react";

export function MetricCardExample() {
  return (
    <Card className="w-[280px]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Total Revenue
        </CardTitle>
        <DollarSign className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">$45,231.89</div>
        <p className="text-xs text-muted-foreground mt-1">+20.1% from last month</p>
      </CardContent>
    </Card>
  );
}
*/
