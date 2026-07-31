import * as React from "react";

//  Local Class Name Utility
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-primary/10", className)}
      {...props}
    />
  );
}

 /* ============================================================================
   WHEN, WHERE, AND HOW TO USE THIS SKELETON COMPONENT
   ============================================================================
  
   WHEN TO USE IT:
   ---------------
   - Use this component to show a placeholder visual representation of content
     while dynamic data is loading (e.g., initial page load, API fetch states).
   - Reduces perceived latency and improves UX by preventing layout shift (CLS).
  
   WHERE TO USE IT:
   ----------------
   - Inside data-driven components or pages such as user profiles, feed cards,
     tables, navigation menus, or list items.
  
   HOW TO USE IT:
   --------------
   1. Copy this entire file into your components folder (e.g., `components/skeleton.tsx`).
   2. Import and combine multiple `<Skeleton />` blocks with custom Tailwind height,
      width, and shape classes to mirror your component's final structure:
  
   ```tsx
   import { Skeleton } from "./skeleton";
  
   export function CardSkeleton() {
     return (
       <div className="flex items-center space-x-4 p-4 border rounded-lg">
         <Skeleton className="h-12 w-12 rounded-full"/>
         <div className="space-y-2">
           <Skeleton className="h-4 w-[250px]"/>
           <Skeleton className="h-4 w-[200px]"/>
         </div>
       </div>
     );
   }
   ```
  */
