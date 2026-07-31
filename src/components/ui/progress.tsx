"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Progress
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Feedback / Status Indicators
 *
 * PATTERN
 * -------
 * Single Component (Zero External Dependencies)
 *
 * DESCRIPTION
 * -----------
 * A linear progress bar component that visualizes completion state or percentages.
 * Includes complete WAI-ARIA progressbar accessibility roles, value clamping (0-100),
 * and CSS transforms for GPU-accelerated smooth animations—completely independent
 * of `@radix-ui/react-progress`.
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

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number | null;
  max?: number;
  getValueLabel?: (value: number, max: number) => string;
}

/**
 * Linear Progress Bar Indicator
 */
const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, max = 100, getValueLabel, ...props }, ref) => {
    // Clamp the percentage value between 0 and 100
    const validValue = Math.min(Math.max(value || 0, 0), max);
    const percentage = Math.round((validValue / max) * 100);

    const valueText = getValueLabel
      ? getValueLabel(validValue, max)
      : `${percentage}%`;

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={validValue}
        aria-valuetext={valueText}
        className={cn(
          "relative h-2 w-full overflow-hidden rounded-full bg-primary/20",
          className,
        )}
        {...props}
      >
        <div
          className="h-full w-full flex-1 bg-primary transition-all duration-300 ease-in-out"
          style={{ transform: `translateX(-${100 - percentage}%)` }}
        />
      </div>
    );
  },
);
Progress.displayName = "Progress";

export { Progress };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use to show completion percentage for file uploads, downloads, or multi-step forms.
✔ Use to indicate task completion or goal tracking (e.g., profile 80% complete).
✔ Use when the process has a known start and end point (determinate progress).

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use when loading times are unknown—use an indeterminate `<Spinner />` instead.
✖ Do NOT use for stepped wizard progression—use a `<Stepper />` component instead.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• File upload dialogs and media processing status cards.
• Dashboard widgets displaying storage consumption or quota usage.
• Course/lesson completion trackers.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. File Upload Progress Example:

import { Progress } from "@/components/ui/progress";

export function UploadStatus() {
  const [progress, setProgress] = React.useState(45);

  return (
    <div className="w-full max-w-sm space-y-2">
      <div className="flex justify-between text-xs font-medium text-muted-foreground">
       <span>Uploading document...</span>
        <span>{progress}%</span>
      </div>
      <Progress value={progress} />
    </div>
  );
}
*/
