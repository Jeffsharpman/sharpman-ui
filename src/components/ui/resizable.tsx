"use client";

import * as React from "react";

/**
 * =============================================================================
 * COMPONENT: Resizable Panels
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Layout / Resizable Containers
 *
 * PATTERN
 * -------
 * Compound Component (Context Provider + Mouse/Touch Drag Engine)
 *
 * DESCRIPTION
 * -----------
 * A multi-pane split layout component allowing users to dynamically resize adjacent panels
 * using drag handles. Supports horizontal and vertical directions, min/max constraints,
 * and custom grip handles completely independent of `react-resizable-panels` or Lucide icons.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & SVG ICONS
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/** Pure SVG Vertical Grip Icon */
function GripVerticalIcon({ className }: { className?: string }) {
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
      <circle cx="9" cy="12" r="1" />
      <circle cx="9" cy="5" r="1" />
      <circle cx="9" cy="19" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="15" cy="5" r="1" />
      <circle cx="15" cy="19" r="1" />
    </svg>
  );
}

/* =============================================================================
   2. CONTEXT & TYPES
============================================================================= */

interface ResizablePanelGroupContextValue {
  direction: "horizontal" | "vertical";
  sizes: number[];
  registerPanel: (index: number, minSize?: number, maxSize?: number) => void;
  startDragging: (
    handleIndex: number,
    event: React.MouseEvent | React.TouchEvent,
  ) => void;
}

const ResizablePanelGroupContext =
  React.createContext<ResizablePanelGroupContextValue | null>(null);

function useResizablePanelGroupContext() {
  const context = React.useContext(ResizablePanelGroupContext);
  if (!context) {
    throw new Error(
      "Resizable sub-components must be used within <ResizablePanelGroup />",
    );
  }
  return context;
}

/* =============================================================================
   3. COMPONENTS
============================================================================= */

export interface ResizablePanelGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "horizontal" | "vertical";
}

/**
 * Root Resizable Panel Container
 */
const ResizablePanelGroup = React.forwardRef<
  HTMLDivElement,
  ResizablePanelGroupProps
>(({ className, direction = "horizontal", children, ...props }, ref) => {
  const groupRef = React.useRef<HTMLDivElement | null>(null);
  const [sizes, setSizes] = React.useState<number[]>([]);
  const panelConstraints = React.useRef<
    Map<number, { minSize: number; maxSize: number }>
  >(new Map());

  React.useImperativeHandle(ref, () => groupRef.current as HTMLDivElement);

  const registerPanel = React.useCallback(
    (index: number, minSize = 10, maxSize = 100) => {
      panelConstraints.current.set(index, { minSize, maxSize });
      setSizes((prev) => {
        if (prev[index] !== undefined) return prev;
        const next = [...prev];
        next[index] = 50; // Default equal distribution percentage
        return next;
      });
    },
    [],
  );

  const startDragging = React.useCallback(
    (handleIndex: number, event: React.MouseEvent | React.TouchEvent) => {
      if (!groupRef.current) return;

      const rect = groupRef.current.getBoundingClientRect();
      const startPos =
        direction === "horizontal"
          ? "touches" in event
            ? event.touches[0].clientX
            : event.clientX
          : "touches" in event
            ? event.touches[0].clientY
            : event.clientY;

      const totalDimension =
        direction === "horizontal" ? rect.width : rect.height;

      const initialLeftSize = sizes[handleIndex] || 50;
      const initialRightSize = sizes[handleIndex + 1] || 50;

      const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
        const currentPos =
          direction === "horizontal"
            ? "touches" in moveEvent
              ? moveEvent.touches[0].clientX
              : moveEvent.clientX
            : "touches" in moveEvent
              ? moveEvent.touches[0].clientY
              : moveEvent.clientY;

        const deltaPx = currentPos - startPos;
        const deltaPercentage = (deltaPx / totalDimension) * 100;

        const leftConstraints = panelConstraints.current.get(handleIndex) || {
          minSize: 10,
          maxSize: 100,
        };
        const rightConstraints = panelConstraints.current.get(
          handleIndex + 1,
        ) || { minSize: 10, maxSize: 100 };

        let newLeftSize = initialLeftSize + deltaPercentage;
        let newRightSize = initialRightSize - deltaPercentage;

        // Apply Min/Max constraints
        if (newLeftSize < leftConstraints.minSize) {
          newLeftSize = leftConstraints.minSize;
          newRightSize = initialLeftSize + initialRightSize - newLeftSize;
        } else if (newLeftSize > leftConstraints.maxSize) {
          newLeftSize = leftConstraints.maxSize;
          newRightSize = initialLeftSize + initialRightSize - newLeftSize;
        }

        if (newRightSize < rightConstraints.minSize) {
          newRightSize = rightConstraints.minSize;
          newLeftSize = initialLeftSize + initialRightSize - newRightSize;
        } else if (newRightSize > rightConstraints.maxSize) {
          newRightSize = rightConstraints.maxSize;
          newLeftSize = initialLeftSize + initialRightSize - newRightSize;
        }

        setSizes((prev) => {
          const next = [...prev];
          next[handleIndex] = newLeftSize;
          next[handleIndex + 1] = newRightSize;
          return next;
        });
      };

      const handleEnd = () => {
        document.removeEventListener("mousemove", handleMove);
        document.removeEventListener("mouseup", handleEnd);
        document.removeEventListener("touchmove", handleMove);
        document.removeEventListener("touchend", handleEnd);
      };

      document.addEventListener("mousemove", handleMove);
      document.addEventListener("mouseup", handleEnd);
      document.addEventListener("touchmove", handleMove);
      document.addEventListener("touchend", handleEnd);
    },
    [direction, sizes],
  );

  return (
    <ResizablePanelGroupContext.Provider
      value={{ direction, sizes, registerPanel, startDragging }}
    >
      <div
        ref={groupRef}
        data-panel-group-direction={direction}
        className={cn(
          "flex h-full w-full data-[panel-group-direction=vertical]:flex-col overflow-hidden",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </ResizablePanelGroupContext.Provider>
  );
});
ResizablePanelGroup.displayName = "ResizablePanelGroup";

export interface ResizablePanelProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: number;
  minSize?: number;
  maxSize?: number;
}

/**
 * Individual Resizable Panel
 */
const ResizablePanel = React.forwardRef<HTMLDivElement, ResizablePanelProps>(
  (
    {
      className,
      index = 0,
      minSize = 10,
      maxSize = 100,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const { sizes, registerPanel } = useResizablePanelGroupContext();

    React.useEffect(() => {
      registerPanel(index, minSize, maxSize);
    }, [index, minSize, maxSize, registerPanel]);

    const size = sizes[index] ?? 50;

    return (
      <div
        ref={ref}
        style={{
          flexBasis: `${size}%`,
          flexGrow: 0,
          flexShrink: 0,
          ...style,
        }}
        className={cn("relative overflow-auto", className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);
ResizablePanel.displayName = "ResizablePanel";

export interface ResizableHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: number;
  withHandle?: boolean;
}

/**
 * Resizable Separator Bar Handle
 */
const ResizableHandle = React.forwardRef<HTMLDivElement, ResizableHandleProps>(
  (
    {
      className,
      index = 0,
      withHandle = false,
      onMouseDown,
      onTouchStart,
      ...props
    },
    ref,
  ) => {
    const { direction, startDragging } = useResizablePanelGroupContext();

    return (
      <div
        ref={ref}
        role="separator"
        tabIndex={0}
        data-panel-group-direction={direction}
        className={cn(
          "relative flex w-px items-center justify-center bg-border touch-none select-none cursor-col-resize after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1 data-[panel-group-direction=vertical]:h-px data-[panel-group-direction=vertical]:w-full data-[panel-group-direction=vertical]:cursor-row-resize data-[panel-group-direction=vertical]:after:left-0 data-[panel-group-direction=vertical]:after:h-1 data-[panel-group-direction=vertical]:after:w-full data-[panel-group-direction=vertical]:after:-translate-y-1/2 data-[panel-group-direction=vertical]:after:translate-x-0 [&[data-panel-group-direction=vertical]>div]:rotate-90",
          className,
        )}
        onMouseDown={(e) => {
          onMouseDown?.(e);
          if (!e.defaultPrevented) startDragging(index, e);
        }}
        onTouchStart={(e) => {
          onTouchStart?.(e);
          if (!e.defaultPrevented) startDragging(index, e);
        }}
        {...props}
      >
        {withHandle && (
          <div className="z-10 flex h-4 w-3 items-center justify-center rounded-sm border bg-border text-muted-foreground shadow-xs">
            <GripVerticalIcon className="h-2.5 w-2.5" />
          </div>
        )}
      </div>
    );
  },
);
ResizableHandle.displayName = "ResizableHandle";

export { ResizablePanelGroup, ResizablePanel, ResizableHandle };

/* =============================================================================
   DOCUMENTATION & GUIDELINES
============================================================================= */

/*
--------------------------------------------------------------------------------
WHEN TO USE
--------------------------------------------------------------------------------
✔ Use for complex IDE/code editor layouts (e.g., File Tree | Code Editor | Terminal).
✔ Use for dashboard splits where users need to adjust sidebar vs. main content width.
✔ Use for preview applications (e.g., Markdown Editor | Live Render Output).

--------------------------------------------------------------------------------
WHEN NOT TO USE
--------------------------------------------------------------------------------
✖ Do NOT use for basic page layouts where fixed sidebar widths suffice—use flex/grid layouts instead.
✖ Do NOT use on mobile screens—resizable handles are difficult to drag on small viewports.

--------------------------------------------------------------------------------
WHERE TO USE
--------------------------------------------------------------------------------
• Web-based code editors and playgrounds.
• Multi-pane admin dashboards or file managers.
• Split screen document comparison tools.

--------------------------------------------------------------------------------
HOW TO USE
--------------------------------------------------------------------------------

1. Code Editor & Live Preview Example:

import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";

export function CodeEditorLayout() {
  return (
    <div className="h-[500px] w-full rounded-lg border">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel index={0} minSize={20} defaultSize={50}>
          <div className="flex h-full items-center justify-center p-6 bg-muted/20">
            <span className="font-mono text-sm">Code Editor View</span>
          </div>
        </ResizablePanel>

        <ResizableHandle index={0} withHandle />

        <ResizablePanel index={1} minSize={20} defaultSize={50}>
          <div className="flex h-full items-center justify-center p-6">
            <span className="text-sm text-muted-foreground">Live Preview Output</span>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
*/
