"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { User } from "lucide-react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   TYPES & CONTEXTS
============================================================================= */

type ImageLoadingStatus = "idle" | "loading" | "loaded" | "error";

interface AvatarContextValue {
  status: ImageLoadingStatus;
  setStatus: (status: ImageLoadingStatus) => void;
}

const AvatarContext = createContext<AvatarContextValue | null>(null);

function useAvatarContext() {
  const context = useContext(AvatarContext);
  if (!context) {
    throw new Error(
      "Avatar compound components must be rendered inside an <Avatar />"
    );
  }
  return context;
}

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface AvatarProps extends ComponentPropsWithoutRef<"div"> {
  children?: ReactNode;
}

/**
 * Avatar (Root Container)
 */
const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, children, ...props }, ref) => {
    const [status, setStatus] = useState<ImageLoadingStatus>("idle");

    return (
      <AvatarContext.Provider value={{ status, setStatus }}>
        <div
          ref={ref}
          data-slot="avatar"
          className={cn(
            "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border/50 bg-muted",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </AvatarContext.Provider>
    );
  }
);
Avatar.displayName = "Avatar";

export interface AvatarImageProps extends ComponentPropsWithoutRef<"img"> {
  onLoadingStatusChange?: (status: ImageLoadingStatus) => void;
}

/**
 * AvatarImage
 */
const AvatarImage = forwardRef<HTMLImageElement, AvatarImageProps>(
  ({ className, src, onLoad, onError, onLoadingStatusChange, ...props }, ref) => {
    const { status, setStatus } = useAvatarContext();

    useEffect(() => {
      if (!src) {
        setStatus("error");
        onLoadingStatusChange?.("error");
        return;
      }

      setStatus("loading");
      onLoadingStatusChange?.("loading");
    }, [src, setStatus, onLoadingStatusChange]);

    const handleLoad = (e: SyntheticEvent<HTMLImageElement, Event>) => {
      setStatus("loaded");
      onLoadingStatusChange?.("loaded");
      onLoad?.(e);
    };

    const handleError = (e: SyntheticEvent<HTMLImageElement, Event>) => {
      setStatus("error");
      onLoadingStatusChange?.("error");
      onError?.(e);
    };

    if (status === "error") return null;

    return (
      <img
        ref={ref}
        src={src}
        onLoad={handleLoad}
        onError={handleError}
        data-status={status}
        className={cn(
          "aspect-square h-full w-full object-cover transition-opacity duration-200",
          status === "loaded" ? "opacity-100" : "opacity-0 absolute inset-0",
          className
        )}
        {...props}
      />
    );
  }
);
AvatarImage.displayName = "AvatarImage";

export interface AvatarFallbackProps extends ComponentPropsWithoutRef<"div"> {
  delayMs?: number;
}

/**
 * AvatarFallback
 */
const AvatarFallback = forwardRef<HTMLDivElement, AvatarFallbackProps>(
  ({ className, delayMs, children, ...props }, ref) => {
    const { status } = useAvatarContext();
    const [canRender, setCanRender] = useState(delayMs === undefined);

    useEffect(() => {
      if (delayMs === undefined) return;
      const timer = setTimeout(() => setCanRender(true), delayMs);
      return () => clearTimeout(timer);
    }, [delayMs]);

    // Show fallback if explicit image error occurs, if src is missing, or while loading (if delay passed)
    if (status === "loaded" || !canRender) return null;

    return (
      <div
        ref={ref}
        data-slot="avatar-fallback"
        className={cn(
          "flex h-full w-full items-center justify-center rounded-full bg-muted font-medium text-muted-foreground text-xs uppercase select-none",
          className
        )}
        {...props}
      >
        {children || <User className="h-4 w-4 text-muted-foreground" />}
      </div>
    );
  }
);
AvatarFallback.displayName = "AvatarFallback";

export { Avatar, AvatarImage, AvatarFallback };

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Displaying user profile photos in navigation bars, headers, or lists.
✔ Providing graceful fallback initials or icons when images fail to load or are missing.
✔ Showing organizational or brand logos across dashboard tables.

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Top navigation bar profile menu triggers.
• Comment and discussion thread list items.
• Team member grid cards and settings pages.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: Standard Image with Initials Fallback
------------------------------------------------------
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export function UserAvatarExample() {
  return (
    <Avatar>
      <AvatarImage 
        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=60" 
        alt="User Profile" 
      />
      <AvatarFallback>JD</AvatarFallback>
    </Avatar>
  );
}

Example 2: Broken Image with Default Icon Fallback
------------------------------------------------------
export function BrokenAvatarExample() {
  return (
    <Avatar className="h-12 w-12 border-2 border-primary/20">
      <AvatarImage src="https://broken-link.com/invalid.jpg" alt="Missing User" />
      <AvatarFallback />
    </Avatar>
  );
}

Example 3: Custom Sizing & Shapes
------------------------------------------------------
export function CustomStyledAvatars() {
  return (
    <div className="flex items-center gap-4">

    <Avatar className="h-16 w-16 rounded-xl">
        <AvatarFallback className="rounded-xl bg-primary/10 text-primary font-bold text-lg">
          OJ
        </AvatarFallback>
      </Avatar>

      <Avatar className="h-8 w-8">
        <AvatarFallback className="text-[10px]">JS</AvatarFallback>
      </Avatar>
    </div>
  );
}
*/