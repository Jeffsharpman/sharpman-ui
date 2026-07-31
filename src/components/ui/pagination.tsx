"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Pagination
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Navigation / Data Table Controls
 *
 * PATTERN
 * -------
 * Compound Component (Zero External Dependencies)
 *
 * DESCRIPTION
 * -----------
 * An accessible pagination navigation component for stepping through multi-page data sets.
 * Built with native HTML `<nav>`, `<ul>`, and `<a>` elements, SVG icon indicators,
 * and Tailwind CSS styling without relying on Lucide icons or external button utilities.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & STYLES
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/** Pure SVG Chevron Left Icon */
function ChevronLeftIcon({ className }: { className?: string }) {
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
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

/** Pure SVG Chevron Right Icon */
function ChevronRightIcon({ className }: { className?: string }) {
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
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

/** Pure SVG More Horizontal Icon */
function MoreHorizontalIcon({ className }: { className?: string }) {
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
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

// Standalone button styles to replace external buttonVariants dependency
const basePaginationButtonStyles =
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

const paginationButtonVariants = {
  ghost: "hover:bg-accent hover:text-accent-foreground",
  outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
};

const paginationButtonSizes = {
  default: "h-9 px-4 py-2",
  sm: "h-8 rounded-md px-3 text-xs",
  lg: "h-10 rounded-md px-8",
  icon: "h-9 w-9",
};

/* =============================================================================
   2. COMPONENTS
============================================================================= */

/**
 * Main Pagination Root Container
 */
const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn("mx-auto flex w-full justify-center", className)}
    {...props}
  />
);
Pagination.displayName = "Pagination";

/**
 * List Wrapper for Pagination Items
 */
const PaginationContent = React.forwardRef<HTMLUListElement, React.ComponentProps<"ul">>(
  ({ className, ...props }, ref) => (
    <ul ref={ref} className={cn("flex flex-row items-center gap-1", className)} {...props} />
  )
);
PaginationContent.displayName = "PaginationContent";

/**
 * Individual List Item Wrapper
 */
const PaginationItem = React.forwardRef<HTMLLIElement, React.ComponentProps<"li">>(
  ({ className, ...props }, ref) => <li ref={ref} className={cn("", className)} {...props} />
);
PaginationItem.displayName = "PaginationItem";

export type PaginationLinkProps = {
  isActive?: boolean;
  size?: keyof typeof paginationButtonSizes;
} & React.ComponentProps<"a">;

/**
 * Anchor Link Component styled like a Button
 */
const PaginationLink = ({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    className={cn(
      basePaginationButtonStyles,
      isActive ? paginationButtonVariants.outline : paginationButtonVariants.ghost,
      paginationButtonSizes[size],
      className
    )}
    {...props}
  />
);
PaginationLink.displayName = "PaginationLink";

/**
 * Previous Page Button Link
 */
const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to previous page"
    size="default"
    className={cn("gap-1 pl-2.5", className)}
    {...props}
  >
    <ChevronLeftIcon className="h-4 w-4" />
    <span>Previous</span>
  </PaginationLink>
);
PaginationPrevious.displayName = "PaginationPrevious";

/**
 * Next Page Button Link
 */
const PaginationNext = ({ className, ...props }: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to next page"
    size="default"
    className={cn("gap-1 pr-2.5", className)}
    {...props}
  >
    <span>Next</span>
    <ChevronRightIcon className="h-4 w-4" />
  </PaginationLink>
);
PaginationNext.displayName = "PaginationNext";

/**
 * Ellipsis Indicator for Truncated Page Numbers
 */
const PaginationEllipsis = ({ className, ...props }: React.ComponentProps<"span">) => (
  <span
    aria-hidden
    className={cn("flex h-9 w-9 items-center justify-center", className)}
    {...props}
  >
    <MoreHorizontalIcon className="h-4 w-4" />
    <span className="sr-only">More pages</span>
  </span>
);
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use to divide long data tables, search results, or article feeds across multiple pages.
✔ Use when users need to jump directly to specific numbered pages.
✔ Use when URL query parameter updates (e.g., `?page=2`) are preferred for SEO and shareability.

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for infinite scrolling layouts—use an intersection observer loading trigger instead.
✖ Do NOT use for sequential step-by-step wizard forms—use `<Button>` next/back controls instead.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Bottom of Data Tables (e.g., User Lists, Order History).
• E-commerce catalog category pages.
• Blog post archives or search results feeds.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Full Interactive Pagination Bar Example:

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";

export function DataPaginationExample() {
  const currentPage = 2;
  const totalPages = 10;

  return (
    <Pagination className="my-6">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href={`?page=${currentPage - 1}`} />
        </PaginationItem>

        <PaginationItem>
          <PaginationLink href="?page=1" isActive={currentPage === 1}>
            1
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationLink href="?page=2" isActive={currentPage === 2}>
            2
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationLink href="?page=3" isActive={currentPage === 3}>
            3
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>

        <PaginationItem>
          <PaginationLink href={`?page=${totalPages}`}>
            {totalPages}
          </PaginationLink>
        </PaginationItem>

        <PaginationItem>
          <PaginationNext href={`?page=${currentPage + 1}`} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
*/