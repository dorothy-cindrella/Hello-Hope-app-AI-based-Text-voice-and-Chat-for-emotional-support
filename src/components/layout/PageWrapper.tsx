import { ReactNode } from "react";
import { Navigation } from "./Navigation";
import { cn } from "@/lib/utils";

interface PageWrapperProps {
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function PageWrapper({ children, className, noPadding = false }: PageWrapperProps) {
  return (
    <div className="min-h-screen gradient-calm">
      <Navigation />
      <main 
        className={cn(
          "pt-20 pb-24 md:pt-28 md:pb-8",
          !noPadding && "px-4 md:px-6",
          className
        )}
      >
        <div className="mx-auto max-w-5xl">
          {children}
        </div>
      </main>
    </div>
  );
}
