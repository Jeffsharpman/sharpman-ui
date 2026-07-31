"use client";

import { forwardRef, type ComponentPropsWithoutRef } from "react";

/**
 * Utility function to merge class names dynamically.
 */
function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/* =============================================================================
   COMPONENT PRIMITIVES
============================================================================= */

export interface AspectRatioProps extends ComponentPropsWithoutRef<"div"> {
  ratio?: number;
}

/**
 * AspectRatio (Root Container)
 */
const AspectRatio = forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ className, ratio = 1, style, children, ...props }, ref) => {
    // Calculate padding-bottom percentage for reliable ratio calculation across all browsers
    const paddingBottom = `${(1 / ratio) * 100}%`;

    return (
      <div
        ref={ref}
        data-slot="aspect-ratio"
        style={{
          position: "relative",
          width: "100%",
          paddingBottom,
          ...style,
        }}
        className={cn("w-full overflow-hidden", className)}
        {...props}
      >
        <div className="absolute inset-0 h-full w-full [&>img]:h-full [&>img]:w-full [&>img]:object-cover [&>video]:h-full [&>video]:w-full [&>video]:object-cover">
          {children}
        </div>
      </div>
    );
  },
);
AspectRatio.displayName = "AspectRatio";

export { AspectRatio };

/* =============================================================================
   DOCUMENTATION & EXAMPLES
=============================================================================

---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Wrapping media (images, videos, maps, embedded iFrames) that require fixed dimensions.
✔ Uniform media display across grid items (e.g. e-commerce product lists, blog post cards).
✔ Loading placeholders (skeletons) matching exact final image dimensions to prevent CLS (Cumulative Layout Shift).

---------------------------------------------------------
WHERE TO USE
---------------------------------------------------------
• Portfolio item previews & card thumbnails.
• Video embeds (YouTube, Vimeo) requiring a 16:9 widescreen ratio.
• User avatars or product galleries requiring a 1:1 square ratio.

---------------------------------------------------------
HOW TO USE (EXAMPLES)
---------------------------------------------------------

Example 1: Widescreen Image Card (16:9)
------------------------------------------------------
import { AspectRatio } from "@/components/ui/aspect-ratio";

export function WidescreenCardExample() {
  return (
    <div className="w-80 rounded-xl border border-border bg-card overflow-hidden shadow-sm">
      <AspectRatio ratio={16 / 9}>
        <img
          src="https://images.unsplash.com/photo-1588345921523-c2dcdb7f1dcd?w=800&auto=format&fit=crop&q=60"
          alt="Abstract landscape"
        />
      </AspectRatio>
      <div className="p-4">
        <h3 className="font-semibold text-foreground">Widescreen Preview</h3>
        <p className="text-xs text-muted-foreground mt-1">16:9 ratio wrapper.</p>
      </div>
    </div>
  );
}

Example 2: Square Profile Avatar Placeholder (1:1)
------------------------------------------------------
export function SquareAvatarExample() {
  return (
    <div className="w-32 rounded-lg border border-border overflow-hidden bg-muted">
      <AspectRatio ratio={1}>
        <img
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=60"
          alt="User Profile"
        />
      </AspectRatio>
    </div>
  );
}

Example 3: Responsive iFrame Video Embed (4:3)
------------------------------------------------------
export function VideoEmbedExample() {
  return (
    <div className="w-full max-w-lg rounded-xl overflow-hidden border border-border">
      <AspectRatio ratio={4 / 3}>
        <iframe
          src="https://www.youtube.com/embed/dQw4w9WgXcQ"
          title="Responsive Embed"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </AspectRatio>
    </div>
  );
}
*/
