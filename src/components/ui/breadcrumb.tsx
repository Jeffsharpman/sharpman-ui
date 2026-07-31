"use client";

import {
  forwardRef,
  isValidElement,
  cloneElement,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type HTMLAttributes,
} from "react";
import { ChevronRight, MoreHorizontal } from "lucide-react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface BreadcrumbProps extends ComponentPropsWithoutRef<"nav"> {
  separator?: ReactNode;
}

/**
 * Breadcrumb Root Navigation Container
 */
const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  ({ separator, ...props }, ref) => (
    <nav ref={ref} aria-label="breadcrumb" data-slot="breadcrumb" {...props} />
  )
);
Breadcrumb.displayName = "Breadcrumb";

/**
 * BreadcrumbList Container (<ol>)
 */
const BreadcrumbList = forwardRef<
  HTMLOListElement,
  ComponentPropsWithoutRef<"ol">
>(({ className, ...props }, ref) => (
  <ol
    ref={ref}
    data-slot="breadcrumb-list"
    className={cn(
      "flex flex-wrap items-center gap-1.5 wrap-break-word text-sm text-muted-foreground sm:gap-2.5",
      className
    )}
    {...props}
  />
));
BreadcrumbList.displayName = "BreadcrumbList";

/**
 * BreadcrumbItem Wrapper (<li>)
 */
const BreadcrumbItem = forwardRef<
  HTMLLIElement,
  ComponentPropsWithoutRef<"li">
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    data-slot="breadcrumb-item"
    className={cn("inline-flex items-center gap-1.5", className)}
    {...props}
  />
));
BreadcrumbItem.displayName = "BreadcrumbItem";

export interface BreadcrumbLinkProps extends ComponentPropsWithoutRef<"a"> {
  asChild?: boolean;
}

/**
 * BreadcrumbLink Interactive Element
 */
const BreadcrumbLink = forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  ({ asChild = false, className, children, ...props }, ref) => {
    if (asChild && isValidElement(children)) {
      return cloneElement(children as React.ReactElement<any>, {
        ref,
        className: cn(
          "transition-colors hover:text-foreground focus-visible:outline-none focus-visible:underline",
          (children.props as any).className,
          className
        ),
        ...props,
      });
    }

    return (
      <a
        ref={ref}
        data-slot="breadcrumb-link"
        className={cn(
          "transition-colors hover:text-foreground focus-visible:outline-none focus-visible:underline",
          className
        )}
        {...props}
      >
        {children}
      </a>
    );
  }
);
BreadcrumbLink.displayName = "BreadcrumbLink";

/**
 * BreadcrumbPage Active Terminal Node
 */
const BreadcrumbPage = forwardRef<
  HTMLSpanElement,
  ComponentPropsWithoutRef<"span">
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    role="link"
    aria-disabled="true"
    aria-current="page"
    data-slot="breadcrumb-page"
    className={cn("font-medium text-foreground", className)}
    {...props}
  />
));
BreadcrumbPage.displayName = "BreadcrumbPage";

export interface BreadcrumbSeparatorProps extends HTMLAttributes<HTMLLIElement> {
  children?: ReactNode;
}

/**
 * BreadcrumbSeparator Node
 */
const BreadcrumbSeparator = ({
  children,
  className,
  ...props
}: BreadcrumbSeparatorProps) => (
  <li
    role="presentation"
    aria-hidden="true"
    data-slot="breadcrumb-separator"
    className={cn("text-muted-foreground/70 [&>svg]:h-3.5 [&>svg]:w-3.5", className)}
    {...props}
  >
    {children ?? <ChevronRight />}
  </li>
);
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";

export interface BreadcrumbEllipsisProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * BreadcrumbEllipsis Collapsed Path Node
 */
const BreadcrumbEllipsis = ({
  className,
  ...props
}: BreadcrumbEllipsisProps) => (
  <span
    role="presentation"
    aria-hidden="true"
    data-slot="breadcrumb-ellipsis"
    className={cn("flex h-9 w-9 items-center justify-center", className)}
    {...props}
  >
    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
    <span className="sr-only">More pages</span>
  </span>
);
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Helping users visualize their current position within a deep site hierarchy.
✔ Facilitating quick backwards navigation to parent or ancestor categories.
✔ Standardizing breadcrumb structures across documentation, web stores, and admin dashboards.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Top of detail view pages (e.g., e-commerce product pages: Home > Men > Shoes > Sneakers).
• Admin portal sub-pages (e.g., Settings > Team > Permissions).
• Documentation hubs and multi-tiered blog structures.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: Standard Hierarchy Navigation
------------------------------------------------------
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export function StandardBreadcrumbExample() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs">Documentation</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Components</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

Example 2: Collapsed Path with Ellipsis & Custom Separator
------------------------------------------------------
import { Slash } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "@/components/ui/breadcrumb";

export function CollapsedBreadcrumbExample() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Slash className="h-3 w-3" />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Slash className="h-3 w-3" />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

Example 3: Polymorphic Framework Link Integration (e.g. Next.js / React Router)
------------------------------------------------------
// import Link from "next/link";

export function PolymorphicLinkExample() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            // <Link href="/dashboard">Dashboard</Link> 
            <a href="/dashboard">Dashboard</a>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Analytics</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
*/