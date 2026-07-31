"use client";

import * as React from "react";

// Local Class Name Utility
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

/* =============================================================================
   1. TYPES & INTERFACES
============================================================================= */

export interface SliderProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "value" | "defaultValue" | "onChange"
> {
  value?: number[];
  defaultValue?: number[];
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  onValueChange?: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  name?: string;
}

/* =============================================================================
   2. COMPONENT IMPLEMENTATION (ZERO DEPENDENCIES)
============================================================================= */

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      className,
      value: controlledValue,
      defaultValue = [0],
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      onValueChange,
      onValueCommit,
      name,
      ...props
    },
    ref,
  ) => {
    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] =
      React.useState<number[]>(defaultValue);
    const activeThumbIndexRef = React.useRef<number | null>(null);

    const values = isControlled ? controlledValue! : uncontrolledValue;

    // Helper to round value according to step, min, and max
    const clampAndStep = React.useCallback(
      (val: number) => {
        const steppedVal = Math.round((val - min) / step) * step + min;
        return Math.min(Math.max(steppedVal, min), max);
      },
      [min, max, step],
    );

    const updateValue = React.useCallback(
      (newValue: number, index: number) => {
        const nextValues = [...values];
        nextValues[index] = clampAndStep(newValue);

        // Sort values if multi-thumb slider to avoid crossing indices out of order
        nextValues.sort((a, b) => a - b);

        if (!isControlled) {
          setUncontrolledValue(nextValues);
        }

        onValueChange?.(nextValues);
      },
      [values, clampAndStep, isControlled, onValueChange],
    );

    const getValueFromPointer = React.useCallback(
      (clientX: number) => {
        if (!trackRef.current) return min;
        const rect = trackRef.current.getBoundingClientRect();
        const percentage = Math.max(
          0,
          Math.min(1, (clientX - rect.left) / rect.width),
        );
        return min + percentage * (max - min);
      },
      [min, max],
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      e.preventDefault();

      const rawValue = getValueFromPointer(e.clientX);

      // Find nearest thumb index
      let nearestIndex = 0;
      let minDistance = Infinity;

      values.forEach((val, idx) => {
        const distance = Math.abs(val - rawValue);
        if (distance < minDistance) {
          minDistance = distance;
          nearestIndex = idx;
        }
      });

      activeThumbIndexRef.current = nearestIndex;
      updateValue(rawValue, nearestIndex);

      const handlePointerMove = (moveEvent: PointerEvent) => {
        if (activeThumbIndexRef.current !== null) {
          const updatedRawValue = getValueFromPointer(moveEvent.clientX);
          updateValue(updatedRawValue, activeThumbIndexRef.current);
        }
      };

      const handlePointerUp = () => {
        if (activeThumbIndexRef.current !== null) {
          onValueCommit?.(values);
          activeThumbIndexRef.current = null;
        }
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      };

      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    };

    const handleKeyDown = (
      e: React.KeyboardEvent<HTMLSpanElement>,
      index: number,
    ) => {
      if (disabled) return;

      let delta = 0;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -step;
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = step;
      else if (e.key === "PageDown") delta = -step * 10;
      else if (e.key === "PageUp") delta = step * 10;
      else if (e.key === "Home") updateValue(min, index);
      else if (e.key === "End") updateValue(max, index);

      if (delta !== 0) {
        e.preventDefault();
        updateValue(values[index] + delta, index);
      }
    };

    // Calculate percentage range for active track
    const minVal = values.length > 1 ? Math.min(...values) : min;
    const maxVal = values.length > 1 ? Math.max(...values) : values[0];

    const leftPercentage = ((minVal - min) / (max - min)) * 100;
    const widthPercentage =
      values.length > 1
        ? ((maxVal - minVal) / (max - min)) * 100
        : leftPercentage;

    return (
      <div
        ref={ref}
        role="group"
        className={cn(
          "relative flex w-full touch-none select-none items-center py-1.5",
          disabled && "opacity-50 pointer-events-none",
          className,
        )}
        onPointerDown={handlePointerDown}
        {...props}
      >
        {/* Track background */}
        <div
          ref={trackRef}
          className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20"
        >
          {/* Track dynamic range highlight */}
          <div
            className="absolute h-full bg-primary"
            style={{
              left: values.length > 1 ? `${leftPercentage}%` : "0%",
              width:
                values.length > 1
                  ? `${widthPercentage}%`
                  : `${leftPercentage}%`,
            }}
          />
        </div>

        {/* Thumbs */}
        {values.map((val, index) => {
          const thumbPercentage = ((val - min) / (max - min)) * 100;
          return (
            <span
              key={index}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-valuenow={val}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-orientation="horizontal"
              aria-disabled={disabled}
              onKeyDown={(e) => handleKeyDown(e, index)}
              style={{
                left: `${thumbPercentage}%`,
                transform: "translateX(-50%)",
              }}
              className="absolute block h-4 w-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:border-primary focus:border-primary"
            />
          );
        })}

        {/* Hidden Form Inputs */}
        {name &&
          values.map((val, idx) => (
            <input
              key={idx}
              type="hidden"
              name={values.length > 1 ? `${name}[]` : name}
              value={val}
            />
          ))}
      </div>
    );
  },
);

Slider.displayName = "Slider";

/* ============================================================================
 WHEN, WHERE, AND HOW TO USE THIS SLIDER COMPONENT
 ============================================================================

 WHEN TO USE IT:
 ---------------
 - Use for selecting a single numeric value or a range within a bounded interval
   (e.g., volume, brightness, budget filters, audio track timelines).
 - Ideal for custom design systems avoiding external Radix dependencies.

 WHERE TO USE IT:
 ----------------
 - Media player controls, price-range search filters, settings forms, audio editors,
   and configuration dashboards.

 HOW TO USE IT:
 --------------
 1. Copy this entire file into your components folder (e.g., `components/slider.tsx`).
 2. Use as single value or multi-thumb range slider:

 ```tsx
 import { Slider } from "./slider";

 export function PriceFilter() {
   const [range, setRange] = React.useState([20, 80]);

   return (
     <div className="w-64 space-y-4">
       <div className="flex justify-between text-sm font-medium">
         <span>Price Range</span>
         <span>${range[0]} -${range[1]}</span>
       </div>
       <Slider * // max="{100}" min="{0}" onValueChange="{setRange}" step="{5}" value="{range}"/>
     </div>
   );
 }
 ```
*/
