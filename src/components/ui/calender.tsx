"use client";

import {
  forwardRef,
  useState,
  useMemo,
  type ComponentPropsWithoutRef,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & HELPERS
============================================================================= */

export type CalendarSelectionMode = "single" | "range" | "multiple";

export interface DateRange {
  from?: Date;
  to?: Date;
}

export type SelectedDate = Date | DateRange | Date[] | undefined;

export interface CalendarProps extends Omit<
  ComponentPropsWithoutRef<"div">,
  "onSelect"
> {
  mode?: CalendarSelectionMode;
  selected?: SelectedDate;
  onSelect?: (value: any) => void;
  month?: Date;
  onMonthChange?: (month: Date) => void;
  showOutsideDays?: boolean;
  captionLayout?: "label" | "dropdown";
  disabled?: (date: Date) => boolean;
  min?: Date;
  max?: Date;
}

/**
 * Date calculation utilities
 */
function isSameDay(date1?: Date, date2?: Date): boolean {
  if (!date1 || !date2) return false;
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function isDateInRange(date: Date, range?: DateRange): boolean {
  if (!range?.from || !range?.to) return false;
  const t = date.getTime();
  const start = new Date(range.from).setHours(0, 0, 0, 0);
  const end = new Date(range.to).setHours(23, 59, 59, 999);
  return t >= start && t <= end;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

/**
 * Calendar Root Component
 */
const Calendar = forwardRef<HTMLDivElement, CalendarProps>(
  (
    {
      className,
      mode = "single",
      selected,
      onSelect,
      month: controlledMonth,
      onMonthChange,
      showOutsideDays = true,
      captionLayout = "label",
      disabled,
      min,
      max,
      ...props
    },
    ref,
  ) => {
    const [currentMonth, setCurrentMonth] = useState<Date>(
      controlledMonth || (selected instanceof Date ? selected : new Date()),
    );

    const activeMonth = controlledMonth || currentMonth;

    const handleMonthChange = (newMonth: Date) => {
      if (!controlledMonth) {
        setCurrentMonth(newMonth);
      }
      onMonthChange?.(newMonth);
    };

    const nextMonth = () => {
      handleMonthChange(
        new Date(activeMonth.getFullYear(), activeMonth.getMonth() + 1, 1),
      );
    };

    const prevMonth = () => {
      handleMonthChange(
        new Date(activeMonth.getFullYear(), activeMonth.getMonth() - 1, 1),
      );
    };

    // Generate Calendar Grid Days
    const gridDays = useMemo(() => {
      const year = activeMonth.getFullYear();
      const month = activeMonth.getMonth();

      const firstDayOfMonth = new Date(year, month, 1);
      const lastDayOfMonth = new Date(year, month + 1, 0);

      const startingDayOfWeek = firstDayOfMonth.getDay();
      const daysInMonth = lastDayOfMonth.getDate();

      const days: { date: Date; isOutside: boolean }[] = [];

      // Previous month padding days
      const prevMonthLastDay = new Date(year, month, 0).getDate();
      for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        days.push({
          date: new Date(year, month - 1, prevMonthLastDay - i),
          isOutside: true,
        });
      }

      // Current month days
      for (let i = 1; i <= daysInMonth; i++) {
        days.push({
          date: new Date(year, month, i),
          isOutside: false,
        });
      }

      // Next month padding days
      const remainingSlots = 42 - days.length; // 6 rows * 7 days
      for (let i = 1; i <= remainingSlots; i++) {
        days.push({
          date: new Date(year, month + 1, i),
          isOutside: true,
        });
      }

      return days;
    }, [activeMonth]);

    const handleDateClick = (date: Date) => {
      if (!onSelect) return;

      if (mode === "single") {
        onSelect(date);
      } else if (mode === "multiple") {
        const currentList = Array.isArray(selected) ? [...selected] : [];
        const existsIndex = currentList.findIndex((d) => isSameDay(d, date));
        if (existsIndex > -1) {
          currentList.splice(existsIndex, 1);
        } else {
          currentList.push(date);
        }
        onSelect(currentList);
      } else if (mode === "range") {
        const currentRange = (selected as DateRange) || {};
        if (!currentRange.from || (currentRange.from && currentRange.to)) {
          onSelect({ from: date, to: undefined });
        } else if (date < currentRange.from) {
          onSelect({ from: date, to: currentRange.from });
        } else {
          onSelect({ from: currentRange.from, to: date });
        }
      }
    };

    const isDateDisabled = (date: Date) => {
      if (disabled?.(date)) return true;
      if (min && date < new Date(min.setHours(0, 0, 0, 0))) return true;
      if (max && date > new Date(max.setHours(23, 59, 59, 999))) return true;
      return false;
    };

    return (
      <div
        ref={ref}
        data-slot="calendar"
        className={cn(
          "p-3 bg-background border border-border rounded-lg w-fit select-none",
          className,
        )}
        {...props}
      >
        {/* Header Navigation */}
        <div className="flex items-center justify-between gap-2 pb-3">
          {captionLayout === "dropdown" ? (
            <div className="flex items-center gap-1">
              <select
                value={activeMonth.getMonth()}
                onChange={(e) =>
                  handleMonthChange(
                    new Date(
                      activeMonth.getFullYear(),
                      parseInt(e.target.value),
                      1,
                    ),
                  )
                }
                className="h-8 rounded-md border border-input bg-background px-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                value={activeMonth.getFullYear()}
                onChange={(e) =>
                  handleMonthChange(
                    new Date(
                      parseInt(e.target.value),
                      activeMonth.getMonth(),
                      1,
                    ),
                  )
                }
                className="h-8 rounded-md border border-input bg-background px-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {Array.from(
                  { length: 20 },
                  (_, i) => activeMonth.getFullYear() - 10 + i,
                ).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="text-sm font-semibold px-1">
              {MONTHS[activeMonth.getMonth()]} {activeMonth.getFullYear()}
            </span>
          )}

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={prevMonth}
              aria-label="Previous Month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={nextMonth}
              aria-label="Next Month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Days of Week */}
        <div className="grid grid-cols-7 gap-1 mb-1 text-center">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-[0.75rem] font-medium text-muted-foreground py-1"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Date Grid */}
        <div className="grid grid-cols-7 gap-1" role="grid">
          {gridDays.map(({ date, isOutside }, index) => {
            if (isOutside && !showOutsideDays) {
              return <div key={index} className="h-8 w-8" />;
            }

            const isToday = isSameDay(date, new Date());
            const isDisabled = isDateDisabled(date);

            let isSelected = false;
            let isRangeStart = false;
            let isRangeEnd = false;
            let isRangeMiddle = false;

            if (mode === "single" && selected instanceof Date) {
              isSelected = isSameDay(date, selected);
            } else if (mode === "multiple" && Array.isArray(selected)) {
              isSelected = selected.some((d) => isSameDay(d, date));
            } else if (
              mode === "range" &&
              selected &&
              "from" in (selected as object)
            ) {
              const range = selected as DateRange;
              isRangeStart = isSameDay(date, range.from);
              isRangeEnd = isSameDay(date, range.to);
              isRangeMiddle =
                isDateInRange(date, range) && !isRangeStart && !isRangeEnd;
              isSelected = isRangeStart || isRangeEnd || isRangeMiddle;
            }

            return (
              <button
                key={index}
                type="button"
                disabled={isDisabled}
                onClick={() => handleDateClick(date)}
                className={cn(
                  "h-8 w-8 text-xs font-normal rounded-md transition-all flex items-center justify-center relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring select-none",
                  isOutside && "text-muted-foreground/40",
                  !isOutside &&
                    "text-foreground hover:bg-accent hover:text-accent-foreground",
                  isToday &&
                    !isSelected &&
                    "bg-accent/50 text-accent-foreground font-semibold border border-border",
                  isSelected &&
                    "bg-primary text-primary-foreground font-semibold hover:bg-primary/90",
                  isRangeMiddle &&
                    "bg-accent text-accent-foreground rounded-none hover:bg-accent",
                  isRangeStart &&
                    "rounded-r-none bg-primary text-primary-foreground",
                  isRangeEnd &&
                    "rounded-l-none bg-primary text-primary-foreground",
                  isDisabled &&
                    "opacity-30 pointer-events-none cursor-not-allowed",
                )}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    );
  },
);
Calendar.displayName = "Calendar";

export { Calendar };

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Selecting date points, dates within a range, or multiple days.
✔ Integration inside popovers or modal dialogs to construct standard Date Pickers.
✔ Displaying visual date contexts for booking, filters, or schedule interfaces.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Analytics filtering panels (e.g. Filter by Date Range).
• Flight/Hotel booking forms.
• Scheduling and task due-date selectors.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: Single Date Picker
------------------------------------------------------
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";

export function SingleCalendarExample() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
    />
  );
}

Example 2: Date Range Picker with Month/Year Selectors
------------------------------------------------------
import { useState } from "react";
import { Calendar, DateRange } from "@/components/ui/calendar";

export function RangeCalendarExample() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(new Date().setDate(new Date().getDate() + 5)),
  });

  return (
    <Calendar
      mode="range"
      captionLayout="dropdown"
      selected={range}
      onSelect={setRange}
    />
  );
}
*/
