"use client";

import {
  forwardRef,
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type HTMLAttributes,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type TouchEvent,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "./button";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & CONTEXT SETUP
============================================================================= */

export interface CarouselProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  autoplay?: boolean;
  autoplayInterval?: number;
  loop?: boolean;
  onIndexChange?: (index: number) => void;
}

interface CarouselContextProps {
  orientation: "horizontal" | "vertical";
  selectedIndex: number;
  totalSlides: number;
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  registerSlide: () => number;
  unregisterSlide: () => void;
}

const CarouselContext = createContext<CarouselContextProps | null>(null);

function useCarousel() {
  const context = useContext(CarouselContext);
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }
  return context;
}

/* =============================================================================
   1. ROOT COMPONENT
============================================================================= */

/**
 * Carousel Root Component
 */
const Carousel = forwardRef<HTMLDivElement, CarouselProps>(
  (
    {
      className,
      orientation = "horizontal",
      autoplay = false,
      autoplayInterval = 4000,
      loop = true,
      onIndexChange,
      children,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [totalSlides, setTotalSlides] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    // Touch swipe handling state
    const touchStartRef = useRef<number | null>(null);
    const touchDeltaRef = useRef<number>(0);

    const slideCountRef = useRef(0);

    const registerSlide = useCallback(() => {
      const index = slideCountRef.current;
      slideCountRef.current += 1;
      setTotalSlides(slideCountRef.current);
      return index;
    }, []);

    const unregisterSlide = useCallback(() => {
      slideCountRef.current = Math.max(0, slideCountRef.current - 1);
      setTotalSlides(slideCountRef.current);
    }, []);

    const canScrollPrev = loop || selectedIndex > 0;
    const canScrollNext = loop || selectedIndex < totalSlides - 1;

    const scrollTo = useCallback(
      (index: number) => {
        if (totalSlides === 0) return;
        let targetIndex = index;
        if (loop) {
          targetIndex = (index + totalSlides) % totalSlides;
        } else {
          targetIndex = Math.max(0, Math.min(index, totalSlides - 1));
        }
        setSelectedIndex(targetIndex);
        onIndexChange?.(targetIndex);
      },
      [loop, totalSlides, onIndexChange],
    );

    const scrollPrev = useCallback(() => {
      if (canScrollPrev) scrollTo(selectedIndex - 1);
    }, [canScrollPrev, selectedIndex, scrollTo]);

    const scrollNext = useCallback(() => {
      if (canScrollNext) scrollTo(selectedIndex + 1);
    }, [canScrollNext, selectedIndex, scrollTo]);

    // Keyboard navigation
    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (orientation === "horizontal") {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          scrollPrev();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          scrollNext();
        }
      } else {
        if (e.key === "ArrowUp") {
          e.preventDefault();
          scrollPrev();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          scrollNext();
        }
      }
      onKeyDown?.(e);
    };

    // Autoplay Timer
    useEffect(() => {
      if (!autoplay || isHovered || totalSlides <= 1) return;
      const timer = setInterval(() => {
        scrollNext();
      }, autoplayInterval);
      return () => clearInterval(timer);
    }, [autoplay, autoplayInterval, isHovered, totalSlides, scrollNext]);

    // Touch events for mobile swiping
    const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
      touchStartRef.current =
        orientation === "horizontal"
          ? e.touches[0].clientX
          : e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
      if (touchStartRef.current === null) return;
      const currentPos =
        orientation === "horizontal"
          ? e.touches[0].clientX
          : e.touches[0].clientY;
      touchDeltaRef.current = touchStartRef.current - currentPos;
    };

    const handleTouchEnd = () => {
      if (Math.abs(touchDeltaRef.current) > 40) {
        if (touchDeltaRef.current > 0) {
          scrollNext();
        } else {
          scrollPrev();
        }
      }
      touchStartRef.current = null;
      touchDeltaRef.current = 0;
    };

    return (
      <CarouselContext.Provider
        value={{
          orientation,
          selectedIndex,
          totalSlides,
          scrollPrev,
          scrollNext,
          scrollTo,
          canScrollPrev,
          canScrollNext,
          registerSlide,
          unregisterSlide,
        }}
      >
        <div
          ref={ref}
          role="region"
          aria-roledescription="carousel"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className={cn(
            "relative outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-lg",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </CarouselContext.Provider>
    );
  },
);
Carousel.displayName = "Carousel";

/* =============================================================================
   2. TRACK & ITEM CONTAINERS
============================================================================= */

/**
 * CarouselContent Track Container
 */
const CarouselContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, style, ...props }, ref) => {
  const { orientation, selectedIndex } = useCarousel();

  const transformStyle =
    orientation === "horizontal"
      ? `translateX(-${selectedIndex * 100}%)`
      : `translateY(-${selectedIndex * 100}%)`;

  return (
    <div className="overflow-hidden w-full h-full rounded-lg">
      <div
        ref={ref}
        data-slot="carousel-content"
        style={{
          transform: transformStyle,
          ...style,
        }}
        className={cn(
          "flex transition-transform duration-300 ease-out h-full",
          orientation === "vertical" && "flex-col",
          className,
        )}
        {...props}
      />
    </div>
  );
});
CarouselContent.displayName = "CarouselContent";

/**
 * CarouselItem Slide Element
 */
const CarouselItem = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { registerSlide, unregisterSlide } = useCarousel();

    useEffect(() => {
      registerSlide();
      return () => unregisterSlide();
    }, [registerSlide, unregisterSlide]);

    return (
      <div
        ref={ref}
        role="group"
        aria-roledescription="slide"
        data-slot="carousel-item"
        className={cn(
          "min-w-0 shrink-0 grow-0 basis-full w-full h-full",
          className,
        )}
        {...props}
      />
    );
  },
);
CarouselItem.displayName = "CarouselItem";

/* =============================================================================
   3. NAVIGATION & PAGINATION
============================================================================= */

/**
 * CarouselPrevious Button Trigger
 */
const CarouselPrevious = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, ref) => {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel();

  return (
    <Button
      ref={ref}
      variant="outline"
      size="icon"
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      className={cn(
        "absolute h-8 w-8 rounded-full shadow-sm z-10",
        orientation === "horizontal"
          ? "-left-10 top-1/2 -translate-y-1/2"
          : "-top-10 left-1/2 -translate-x-1/2 rotate-90",
        className,
      )}
      {...props}
    >
      <ArrowLeft className="h-4 w-4" />
      <span className="sr-only">Previous slide</span>
    </Button>
  );
});
CarouselPrevious.displayName = "CarouselPrevious";

/**
 * CarouselNext Button Trigger
 */
const CarouselNext = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, ref) => {
  const { orientation, scrollNext, canScrollNext } = useCarousel();

  return (
    <Button
      ref={ref}
      variant="outline"
      size="icon"
      disabled={!canScrollNext}
      onClick={scrollNext}
      className={cn(
        "absolute h-8 w-8 rounded-full shadow-sm z-10",
        orientation === "horizontal"
          ? "-right-10 top-1/2 -translate-y-1/2"
          : "-bottom-10 left-1/2 -translate-x-1/2 rotate-90",
        className,
      )}
      {...props}
    >
      <ArrowRight className="h-4 w-4" />
      <span className="sr-only">Next slide</span>
    </Button>
  );
});
CarouselNext.displayName = "CarouselNext";

/**
 * CarouselDots Pagination Indicators
 */
const CarouselDots = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { totalSlides, selectedIndex, scrollTo } = useCarousel();

    if (totalSlides <= 1) return null;

    return (
      <div
        ref={ref}
        data-slot="carousel-dots"
        className={cn(
          "flex items-center justify-center gap-1.5 pt-3",
          className,
        )}
        {...props}
      >
        {Array.from({ length: totalSlides }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => scrollTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={cn(
              "h-2 rounded-full transition-all duration-200 cursor-pointer",
              i === selectedIndex
                ? "w-6 bg-primary"
                : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50",
            )}
          />
        ))}
      </div>
    );
  },
);
CarouselDots.displayName = "CarouselDots";

/**
 * CarouselCounter Numeric Indicator
 */
const CarouselCounter = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { selectedIndex, totalSlides } = useCarousel();

  if (totalSlides <= 0) return null;

  return (
    <div
      ref={ref}
      data-slot="carousel-counter"
      className={cn(
        "text-xs text-muted-foreground text-center pt-2",
        className,
      )}
      {...props}
    >
      {selectedIndex + 1} / {totalSlides}
    </div>
  );
});
CarouselCounter.displayName = "CarouselCounter";

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  CarouselCounter,
};

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Displaying horizontal galleries, product image slide-throughs, or testimonials.
✔ Mobile swipe views where content is partitioned horizontally.
✔ Highlighting featured promo hero cards or banner rotations.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Hero section banners.
• E-commerce product image viewing stacks.
• Customer quote and case-study sliders.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: Basic Carousel with Dots Pagination
------------------------------------------------------
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";

export function StandardCarouselExample() {
  return (
    <div className="w-full max-w-xs mx-auto py-8">
      <Carousel>
        <CarouselContent>
          {[1, 2, 3, 4].map((num) => (
            <CarouselItem key={num}>
              <Card className="m-1">
                <CardContent className="flex aspect-square items-center justify-center p-6">
                  <span className="text-3xl font-bold">{num}</span>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
      </Carousel>
    </div>
  );
}

Example 2: Autoplay Hero Banner Carousel
------------------------------------------------------
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselCounter,
} from "@/components/ui/carousel";

export function AutoplayHeroExample() {
  return (
    <Carousel autoplay autoplayInterval={3500} loop className="w-full max-w-md mx-auto">
      <CarouselContent>
        <CarouselItem>
          <div className="bg-primary/10 border border-border rounded-xl p-8 text-center">
            <h3 className="font-bold text-lg">Slide 1: Speed</h3>
            <p className="text-sm text-muted-foreground">High performance UI components.</p>
          </div>
        </CarouselItem>
        <CarouselItem>
          <div className="bg-primary/10 border border-border rounded-xl p-8 text-center">
            <h3 className="font-bold text-lg">Slide 2: Flexibility</h3>
            <p className="text-sm text-muted-foreground">Zero third-party library dependencies.</p>
          </div>
        </CarouselItem>
      </CarouselContent>
      <CarouselCounter />
    </Carousel>
  );
}
*/
